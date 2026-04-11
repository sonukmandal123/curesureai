import TelegramBot from 'node-telegram-bot-api';
import User from '../models/User.js';
import Record from '../models/Record.js';
import MedicalRecord from '../models/MedicalRecord.js';
import { extractTextFromImageBuffer } from './ocrService.js';
import { extractMedicalData } from './aiService.js';
import cloudinary from '../config/cloudinary.js';
import axios from 'axios';

let bot;

// ─── Cloudinary Upload Helper ───────────────────────────────────
const uploadBufferToCloudinary = (buffer, mimetype) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'curesure/records', resource_type: 'auto' },
      (error, result) => {
        if (result) resolve(result);
        else reject(error);
      }
    );
    stream.end(buffer);
  });
};

// ─── Format Bot Reply ───────────────────────────────────────────
const formatPrescriptionReply = (aiData, fileUrl) => {
  const meds = aiData.medications || [];
  let msg = `✅ *Prescription Processed Successfully*\n\n`;

  if (aiData.issue) msg += `🧠 *Diagnosis:* ${aiData.issue}\n`;
  if (aiData.doctor_name) msg += `👨‍⚕️ *Doctor:* ${aiData.doctor_name}\n`;
  if (aiData.date) msg += `📅 *Date:* ${aiData.date}\n`;

  if (meds.length > 0) {
    msg += `\n💊 *Medications:*\n`;
    meds.forEach((m, i) => {
      msg += `  ${i + 1}. ${m}\n`;
    });
  } else {
    msg += `\n💊 No specific medications detected.`;
  }

  msg += `\n🔗 [View Original File](${fileUrl})`;
  msg += `\n\n_Record saved to your CureSure dashboard._`;
  return msg;
};

const formatReportReply = (aiData, fileUrl) => {
  let msg = `✅ *Medical Report Processed Successfully*\n\n`;

  if (aiData.report_type) msg += `📄 *Report Type:* ${aiData.report_type}\n`;
  if (aiData.issue) msg += `🧠 *Findings:* ${aiData.issue}\n`;
  if (aiData.doctor_name) msg += `👨‍⚕️ *Doctor:* ${aiData.doctor_name}\n`;
  if (aiData.date) msg += `📅 *Date:* ${aiData.date}\n`;

  msg += `\n🔗 [View Original File](${fileUrl})`;
  msg += `\n\n_Record saved to your CureSure dashboard._`;
  return msg;
};

// ─── Process Image/Document Pipeline ────────────────────────────
const processDocument = async (chatId, fileId, mimeType, user) => {
  try {
    // Step 1: Status update
    await bot.sendMessage(chatId, '⏳ Processing your medical document via CureSure AI...');

    // Step 2: Download file from Telegram
    const fileLink = await bot.getFileLink(fileId);
    const response = await axios.get(fileLink, { responseType: 'arraybuffer', timeout: 30000 });
    const imageBuffer = Buffer.from(response.data);
    console.log(`[Telegram] Downloaded file: ${(imageBuffer.length / 1024).toFixed(1)} KB`);

    // Step 3: Upload to Cloudinary
    console.log('[Telegram] Uploading to Cloudinary...');
    const cloudResult = await uploadBufferToCloudinary(imageBuffer, mimeType);
    const fileUrl = cloudResult.secure_url;
    console.log('[Telegram] Cloudinary URL:', fileUrl);

    // Step 4: OCR
    console.log('[Telegram] Running OCR...');
    const extractedText = await extractTextFromImageBuffer(imageBuffer, mimeType);

    if (!extractedText || extractedText.trim() === '') {
      await bot.sendMessage(chatId, '❌ Could not extract text from the image. Please try a clearer photo.');
      return;
    }

    // Step 5: AI Structuring
    await bot.sendMessage(chatId, '🧠 Text extracted. Running AI analysis with Llama3...');
    console.log('[Telegram] Running Groq AI...');
    const aiData = await extractMedicalData(extractedText);
    console.log('[Telegram] AI Result:', JSON.stringify(aiData));

    // Step 6: Normalize medications
    let meds = [];
    if (Array.isArray(aiData.medications)) {
      meds = aiData.medications.map(m => {
        if (typeof m === 'string') return m;
        if (typeof m === 'object' && m !== null) {
          return [m.name, m.dosage, m.frequency, m.duration].filter(Boolean).join(' - ');
        }
        return String(m);
      });
    }

    // Step 7: Save to Record collection
    const newRecord = new Record({
      user: user._id,
      fileUrl,
      extractedText: extractedText || 'No readable text detected.',
      type: aiData.type || 'report',
      issue: aiData.issue || aiData.diagnosis || 'General Medical Record',
      medications: meds,
      doctorName: aiData.doctor_name || '',
      date: aiData.date || '',
      reportType: aiData.report_type || '',
    });
    await newRecord.save();
    console.log('[Telegram] Record saved:', newRecord._id);

    // Step 8: Also save to MedicalRecord (Documents section)
    try {
      const newDocument = new MedicalRecord({
        userId: user._id,
        fileUrl,
        publicId: cloudResult.public_id,
        fileName: `telegram_upload_${Date.now()}`,
      });
      await newDocument.save();
      console.log('[Telegram] Document synced to MedicalRecord collection.');
    } catch (syncErr) {
      console.warn('[Telegram] MedicalRecord sync failed:', syncErr.message);
    }

    // Step 9: Send formatted reply
    const replyMsg = aiData.type === 'prescription'
      ? formatPrescriptionReply({ ...aiData, medications: meds }, fileUrl)
      : formatReportReply(aiData, fileUrl);

    await bot.sendMessage(chatId, replyMsg, { parse_mode: 'Markdown', disable_web_page_preview: true });

  } catch (error) {
    console.error('[Telegram Pipeline Error]:', error.message);
    await bot.sendMessage(chatId, '❌ An error occurred while processing your document. Please try again.');
  }
};

// ─── Main Bot Initialization ────────────────────────────────────
export const initTelegramBot = () => {
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    console.log('Telegram Bot Token not provided, skipping bot initialization.');
    return;
  }

  if (bot) return bot;

  // Polling for development
  bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

  bot.on('polling_error', (error) => {
    if (error.code === 'ETELEGRAM' && error.message.includes('409 Conflict')) {
      // Don't flood logs for 409 (another instance is already handling updates)
    } else {
      console.error('Telegram Polling Error:', error.message);
    }
  });

  // ─── /start Command ──────────────────────────────────────
  bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const firstName = msg.from.first_name || 'there';

    await bot.sendMessage(chatId,
      `👋 Welcome to *CureSure*, ${firstName}!\n\n` +
      `I'm your medical assistant bot. Here's what I can do:\n\n` +
      `📸 *Send a photo* of your prescription or lab report\n` +
      `📄 *Send a document* (PDF/image) of medical records\n\n` +
      `I'll automatically:\n` +
      `  ✅ Extract text using OCR\n` +
      `  ✅ Classify it (Prescription or Report)\n` +
      `  ✅ Extract medicines, diagnosis, doctor info\n` +
      `  ✅ Save it to your CureSure dashboard\n\n` +
      `🔗 *Link your account first:*\n` +
      `Use /link your\\_email@example.com to connect to your CureSure web account.\n\n` +
      `_Safe and Sure, with CureSure._ 💙`,
      { parse_mode: 'Markdown' }
    );
  });

  // ─── /link Command (Link Telegram to CureSure account) ──
  bot.onText(/\/link (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const email = match[1].trim().toLowerCase();

    try {
      const user = await User.findOne({ email });

      if (!user) {
        await bot.sendMessage(chatId,
          `❌ No CureSure account found with email: *${email}*\n\n` +
          `Please register at the CureSure web app first, then try again.`,
          { parse_mode: 'Markdown' }
        );
        return;
      }

      // Save telegramChatId to user
      user.telegramChatId = String(chatId);
      await user.save();

      await bot.sendMessage(chatId,
        `✅ *Account Linked Successfully!*\n\n` +
        `👤 Name: ${user.name}\n` +
        `📧 Email: ${user.email}\n\n` +
        `You can now send prescriptions and reports directly here. They'll appear on your dashboard automatically! 🎉`,
        { parse_mode: 'Markdown' }
      );

      console.log(`[Telegram] Linked chatId ${chatId} → user ${user.email}`);
    } catch (error) {
      console.error('[Telegram Link Error]:', error.message);
      await bot.sendMessage(chatId, '❌ Failed to link account. Please try again.');
    }
  });

  // ─── /status Command ─────────────────────────────────────
  bot.onText(/\/status/, async (msg) => {
    const chatId = msg.chat.id;

    const user = await User.findOne({ telegramChatId: String(chatId) });
    if (user) {
      const recordCount = await Record.countDocuments({ user: user._id });
      await bot.sendMessage(chatId,
        `📊 *Your CureSure Status*\n\n` +
        `👤 ${user.name}\n` +
        `📧 ${user.email}\n` +
        `📋 Records: ${recordCount}\n\n` +
        `_Account linked and active._`,
        { parse_mode: 'Markdown' }
      );
    } else {
      await bot.sendMessage(chatId,
        '⚠️ Your Telegram is not linked to a CureSure account.\n\nUse /link your\\_email@example.com to connect.',
        { parse_mode: 'Markdown' }
      );
    }
  });

  // ─── Handle Incoming Photos ───────────────────────────────
  bot.on('photo', async (msg) => {
    const chatId = msg.chat.id;

    // Find linked user
    const user = await User.findOne({ telegramChatId: String(chatId) });
    if (!user) {
      await bot.sendMessage(chatId,
        '⚠️ Please link your CureSure account first!\n\nUse /link your\\_email@example.com',
        { parse_mode: 'Markdown' }
      );
      return;
    }

    // Get highest resolution photo
    const photo = msg.photo[msg.photo.length - 1];
    await processDocument(chatId, photo.file_id, 'image/jpeg', user);
  });

  // ─── Handle Incoming Documents (PDF, images) ─────────────
  bot.on('document', async (msg) => {
    const chatId = msg.chat.id;
    const doc = msg.document;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'image/webp'];
    if (!allowedTypes.includes(doc.mime_type)) {
      await bot.sendMessage(chatId, '❌ Unsupported file type. Please send an image (JPG, PNG) or PDF.');
      return;
    }

    // Check file size (5MB limit for OCR.space)
    if (doc.file_size > 5 * 1024 * 1024) {
      await bot.sendMessage(chatId, '❌ File too large. Maximum 5MB allowed for processing.');
      return;
    }

    // Find linked user
    const user = await User.findOne({ telegramChatId: String(chatId) });
    if (!user) {
      await bot.sendMessage(chatId,
        '⚠️ Please link your CureSure account first!\n\nUse /link your\\_email@example.com',
        { parse_mode: 'Markdown' }
      );
      return;
    }

    await processDocument(chatId, doc.file_id, doc.mime_type, user);
  });

  // ─── Handle Plain Text ───────────────────────────────────
  bot.on('text', (msg) => {
    const chatId = msg.chat.id;
    // Ignore commands (handled above)
    if (msg.text.startsWith('/')) return;

    bot.sendMessage(chatId,
      '📸 Please send an *image* or *document* of your prescription or lab report.\n\n' +
      'I\'ll process it automatically with AI!\n\n' +
      '_Type /start for help._',
      { parse_mode: 'Markdown' }
    );
  });

  console.log('Telegram Bot Initialized');
  return bot;
};

export const stopTelegramBot = async () => {
  if (bot && bot.isPolling()) {
    console.log('Stopping Telegram Bot polling...');
    await bot.stopPolling();
    bot = null;
  }
};

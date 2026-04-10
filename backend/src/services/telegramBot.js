import TelegramBot from 'node-telegram-bot-api';
import User from '../models/User.js';
import Record from '../models/Record.js';
import { extractTextFromImageBuffer } from './ocrService.js';
import { processMedicalText } from './aiService.js';
import axios from 'axios';

let bot;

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

  bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    
    // Check if user is registered via telegram (using a simple phone match or custom linking)
    // For MVP, we will try to find a user by their telegram ID if we saved it, 
    // or just acknowledge the receipt for now.
    
    if (msg.photo) {
      try {
        bot.sendMessage(chatId, 'Processing your medical document via CureSure AI...');
        
        // Get highest resolution image
        const photo = msg.photo[msg.photo.length - 1];
        const fileLink = await bot.getFileLink(photo.file_id);
        
        // Download image buffer
        const response = await axios.get(fileLink, { responseType: 'arraybuffer' });
        const imageBuffer = Buffer.from(response.data);
        
        // OCR with OCR.space
        const text = await extractTextFromImageBuffer(imageBuffer, 'image/jpeg');
        
        if (!text) {
          bot.sendMessage(chatId, 'Could not extract text from the image. Please try a clearer photo.');
          return;
        }

        // AI Structuring
        bot.sendMessage(chatId, 'Text extracted successfully. Structuring data with Llama3...');
        const aiResult = await processMedicalText(text);

        const medicines = aiResult.medicines || [];
        
        let responseMsg = `✅ Prescription processed for: ${aiResult.patient_name || 'Individual'}\n`;
        if (aiResult.diagnosis) responseMsg += `Diagnosis: ${aiResult.diagnosis}\n`;
        responseMsg += `\nExtracted Medications:\n`;

        if (medicines.length > 0) {
          medicines.forEach(m => {
            const medInfo = typeof m === 'object' 
              ? `${m.name}: ${m.dosage || ''} (${m.frequency || ''})`
              : m;
            responseMsg += `- ${medInfo}\n`;
          });
        } else {
          responseMsg += 'No specific medications detected securely.';
        }
        
        bot.sendMessage(chatId, responseMsg);

      } catch (error) {
        console.error('Telegram Bot Error:', error);
        bot.sendMessage(chatId, 'An error occurred while processing your document.');
      }
    } else {
      bot.sendMessage(chatId, 'Welcome to CureSure! Please attach an image of your prescription or lab report.');
    }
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

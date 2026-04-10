import dotenv from 'dotenv';
import mongoose from 'mongoose';
import axios from 'axios';
import { v2 as cloudinary } from 'cloudinary';
import Tesseract from 'tesseract.js';

dotenv.config();

async function runDiag() {
  console.log('--- CureSure Backend Diagnostics ---');

  // 1. MongoDB
  console.log('\n[1] Testing MongoDB...');
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected successfully.');
    
    // Check if we can write to a test collection
    const TestSchema = new mongoose.Schema({ name: String, createdAt: { type: Date, default: Date.now } });
    const TestModel = mongoose.models.DiagTest || mongoose.model('DiagTest', TestSchema);
    await TestModel.create({ name: 'HealthCheck' });
    console.log('✅ MongoDB Write Access: Verified.');
    await mongoose.connection.close();
  } catch (err) {
    console.error('❌ MongoDB Error:', err.message);
  }

  // 2. Groq API
  console.log('\n[2] Testing Groq API...');
  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY.includes('your_')) {
    console.error('❌ Groq API Key: Missing or placeholder.');
  } else {
    try {
      const response = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model: 'llama3-8b-8192', // Smaller model for quick test
          messages: [{ role: 'user', content: 'Say "Groq is Online"' }],
          max_tokens: 10
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );
      console.log('✅ Groq API Response:', response.data.choices[0].message.content.trim());
    } catch (err) {
      console.error('❌ Groq API Error:', err.response?.data || err.message);
    }
  }

  // 3. Cloudinary
  console.log('\n[3] Testing Cloudinary...');
  if (!process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_API_KEY.includes('your_')) {
    console.error('❌ Cloudinary Config: Missing or placeholder.');
  } else {
    try {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
      });
      const result = await cloudinary.api.ping();
      console.log('✅ Cloudinary Connection:', result.status);
    } catch (err) {
      console.error('❌ Cloudinary Error:', err.message);
    }
  }

  // 4. Tesseract.js
  console.log('\n[4] Testing Tesseract.js...');
  try {
    // Just initialize a worker to see if it loads
    const worker = await Tesseract.createWorker('eng');
    console.log('✅ Tesseract.js Worker: Initialized successfully.');
    await worker.terminate();
  } catch (err) {
    console.error('❌ Tesseract.js Error:', err.message);
  }

  // 5. Telegram Bot (Active Check)
  console.log('\n[5] Testing Telegram Bot (Active)...');
  if (!process.env.TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN.includes('your_')) {
    console.warn('❌ Telegram Bot Token: Still a placeholder.');
  } else {
    try {
      const tgUrl = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/getMe`;
      const response = await axios.get(tgUrl);
      if (response.data.ok) {
        console.log('✅ Telegram Bot: Online!');
        console.log(`   - Bot Name: ${response.data.result.first_name}`);
        console.log(`   - Username: @${response.data.result.username}`);
      } else {
        console.error('❌ Telegram Bot Error: Invalid Token.');
      }
    } catch (err) {
      console.error('❌ Telegram Bot API Error:', err.response?.data?.description || err.message);
    }
  }

  console.log('\n--- Diagnostics Complete ---');
  process.exit(0);
}

runDiag();

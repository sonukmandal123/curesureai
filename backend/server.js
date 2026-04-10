import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import app from './src/app.js';
import { initTelegramBot } from './src/services/telegramBot.js';

dotenv.config();

// Connect to Database
connectDB();

// Initialize external services
initTelegramBot();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

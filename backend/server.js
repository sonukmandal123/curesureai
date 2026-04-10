import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import app from './src/app.js';
import { initTelegramBot, stopTelegramBot } from './src/services/telegramBot.js';

dotenv.config();

// Connect to Database
connectDB();

// Initialize external services
initTelegramBot();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Handle graceful shutdown
const gracefulShutdown = async () => {
  console.log('\nShutting down server gracefully...');
  await stopTelegramBot();
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0); // Exit process
  });
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

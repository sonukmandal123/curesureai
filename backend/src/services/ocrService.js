import Tesseract from 'tesseract.js';

/**
 * Extracts text from an image buffer using Tesseract.js (Free alternative to Google Vision)
 * @param {Buffer} imageBuffer - The image data to process
 * @returns {Promise<string>} - The extracted text
 */
export const extractTextFromImageBuffer = async (imageBuffer) => {
  try {
    const { data: { text } } = await Tesseract.recognize(
      imageBuffer,
      'eng',
      {
        // logger: m => console.log(m) // Optional: for progress monitoring
      }
    );
    return text;
  } catch (error) {
    console.error('Tesseract OCR Error:', error);
    throw new Error('Failed to extract text using Tesseract.js');
  }
};

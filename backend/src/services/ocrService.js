import axios from 'axios';
import FormData from 'form-data';

/**
 * Maps browser mime types to OCR.space accepted file type values
 */
const getOcrFileType = (mimeType) => {
  const map = {
    'image/jpeg': 'JPG',
    'image/jpg': 'JPG',
    'image/png': 'PNG',
    'image/gif': 'GIF',
    'image/tiff': 'TIF',
    'image/bmp': 'BMP',
    'application/pdf': 'PDF',
  };
  return map[mimeType] || 'JPG';
};

/**
 * Maps mime types to proper file extensions
 */
const getFileExtension = (mimeType) => {
  const map = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/tiff': 'tif',
    'image/bmp': 'bmp',
    'application/pdf': 'pdf',
  };
  return map[mimeType] || 'jpg';
};

/**
 * Extracts text from an image buffer using OCR.space API (Multipart Form-Data)
 * @param {Buffer} buffer - The image/PDF data to process
 * @param {string} mimeType - The mime type of the file (e.g. image/jpeg, application/pdf)
 * @returns {Promise<string>} - The extracted text
 */
export const extractTextFromImageBuffer = async (buffer, mimeType) => {
  const apiKey = process.env.OCR_SPACE_API_KEY;

  if (!apiKey) {
    throw new Error('OCR_SPACE_API_KEY is missing in environment variables');
  }

  const fileType = getOcrFileType(mimeType);
  const fileExt = getFileExtension(mimeType);

  console.log(`[OCR.space] Processing file: type=${fileType}, mime=${mimeType}, size=${(buffer.length / 1024).toFixed(1)} KB`);

  try {
    const form = new FormData();
    form.append('apikey', apiKey);
    form.append('language', 'eng');
    form.append('isOverlayRequired', 'false');
    form.append('filetype', fileType);
    form.append('file', buffer, {
      filename: `upload.${fileExt}`,
      contentType: mimeType,
    });

    const response = await axios.post(
      'https://api.ocr.space/parse/image',
      form,
      {
        headers: { ...form.getHeaders() },
        timeout: 60000,
      }
    );

    // Check for API-level errors
    if (response.data.IsErroredOnProcessing) {
      const errMsg = response.data.ErrorMessage?.join('; ') || 'OCR processing failed';
      console.error('[OCR.space] Processing error:', errMsg);
      throw new Error(errMsg);
    }

    // Check for missing results
    if (!response.data.ParsedResults || response.data.ParsedResults.length === 0) {
      console.warn('[OCR.space] No parsed results returned.');
      return '';
    }

    // Check individual file parse status
    const result = response.data.ParsedResults[0];
    if (result.FileParseExitCode !== 1) {
      console.warn('[OCR.space] File parse issue, exit code:', result.FileParseExitCode);
      console.warn('[OCR.space] Error details:', result.ErrorMessage);
    }

    const parsedText = result.ParsedText || '';
    console.log(`[OCR.space] Extracted ${parsedText.length} characters successfully.`);

    return parsedText;
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      console.error('[OCR.space] Request timed out after 60s.');
      throw new Error('OCR processing timed out. Please try a smaller or clearer image.');
    }

    const errorMsg = error.response?.data?.ErrorMessage?.[0] || error.message;
    console.error('[OCR.space] Error:', errorMsg);
    throw new Error(`OCR failed: ${errorMsg}`);
  }
};

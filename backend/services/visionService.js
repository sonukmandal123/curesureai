import vision from '@google-cloud/vision';

// Instantiates a client. Assumes GOOGLE_APPLICATION_CREDENTIALS environment variable is set.
// If it's not set during dev, it might throw, so we export an initialized function safely.
let client;
try {
  client = new vision.ImageAnnotatorClient();
} catch (err) {
  console.log('Vision Client not fully configured, waiting for credentials...');
}

export const extractTextFromImageBuffer = async (imageBuffer) => {
  if (!client) {
    throw new Error('Google Cloud Vision client is not configured.');
  }
  try {
    const [result] = await client.textDetection({ image: { content: imageBuffer } });
    return result.fullTextAnnotation ? result.fullTextAnnotation.text : '';
  } catch (error) {
    console.error('Vision API Error:', error);
    throw new Error('Failed to extract text from image');
  }
};

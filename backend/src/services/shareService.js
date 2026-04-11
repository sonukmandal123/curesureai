import axios from 'axios';
import { PDFDocument } from 'pdf-lib';
import QRCode from 'qrcode';
import cloudinary from '../config/cloudinary.js';

/**
 * Downloads an image from a URL and returns the buffer
 */
const downloadImage = async (url) => {
  const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 30000 });
  return Buffer.from(response.data);
};

/**
 * Detects image type from buffer magic bytes
 */
const getImageType = (buffer) => {
  if (buffer[0] === 0xFF && buffer[1] === 0xD8) return 'jpg';
  if (buffer[0] === 0x89 && buffer[1] === 0x50) return 'png';
  if (buffer[0] === 0x25 && buffer[1] === 0x50) return 'pdf';
  return 'jpg'; // default
};

/**
 * Creates a single PDF from multiple image URLs
 * @param {string[]} fileUrls - Array of Cloudinary image URLs
 * @returns {Promise<Buffer>} - PDF buffer
 */
export const createPdfFromImages = async (fileUrls) => {
  const pdfDoc = await PDFDocument.create();

  for (const url of fileUrls) {
    try {
      const imageBuffer = await downloadImage(url);
      const imageType = getImageType(imageBuffer);

      if (imageType === 'pdf') {
        // If it's already a PDF, merge its pages
        const existingPdf = await PDFDocument.load(imageBuffer);
        const pages = await pdfDoc.copyPages(existingPdf, existingPdf.getPageIndices());
        pages.forEach(page => pdfDoc.addPage(page));
      } else {
        // Embed image
        let image;
        if (imageType === 'png') {
          image = await pdfDoc.embedPng(imageBuffer);
        } else {
          image = await pdfDoc.embedJpg(imageBuffer);
        }

        // Create a page sized to the image (max A4-ish, scale down if needed)
        const maxWidth = 595;  // A4 width in points
        const maxHeight = 842; // A4 height in points

        let width = image.width;
        let height = image.height;

        // Scale to fit A4
        const scaleX = maxWidth / width;
        const scaleY = maxHeight / height;
        const scale = Math.min(scaleX, scaleY, 1); // Don't scale up

        width = width * scale;
        height = height * scale;

        const page = pdfDoc.addPage([maxWidth, maxHeight]);

        // Center the image on the page
        const x = (maxWidth - width) / 2;
        const y = (maxHeight - height) / 2;

        page.drawImage(image, { x, y, width, height });
      }
    } catch (err) {
      console.error(`[Share] Failed to process: ${url}`, err.message);
      // Skip failed images, continue with the rest
    }
  }

  return Buffer.from(await pdfDoc.save());
};

/**
 * Uploads a PDF buffer to Cloudinary
 * @param {Buffer} pdfBuffer - The PDF data
 * @returns {Promise<Object>} - Cloudinary upload result
 */
export const uploadPdfToCloudinary = (pdfBuffer) => {
  return new Promise((resolve, reject) => {
    // Convert to base64 for image upload since we want Cloudinary to treat it as a safe image resource
    const base64Pdf = `data:application/pdf;base64,${pdfBuffer.toString('base64')}`;

    cloudinary.uploader.upload(
      base64Pdf,
      {
        folder: 'curesure/shared',
        resource_type: 'image', // Bypass 'raw' 401 restrictions
        public_id: `shared_${Date.now()}`,
        pages: true, // Process PDF pages
      },
      (error, result) => {
        if (error) return reject(error);
        
        // Ensure the returned URL has a .pdf extension so axios can fetch the original file
        result.secure_url = result.secure_url.replace(/\.\w+$/, '.pdf');
        resolve(result);
      }
    );
  });
};

/**
 * Generates a QR code data URL from a link
 * @param {string} url - The URL to encode  
 * @returns {Promise<string>} - Base64 data URL of the QR code
 */
export const generateQRCode = async (url) => {
  return await QRCode.toDataURL(url, {
    width: 400,
    margin: 2,
    color: { dark: '#1e293b', light: '#ffffff' },
  });
};

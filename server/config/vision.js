import vision from '@google-cloud/vision';
import Tesseract from 'tesseract.js';
import fs from 'fs';

let visionClient = null;
let initialized = false;

const initVisionClient = () => {
  if (initialized) return visionClient;
  initialized = true;
  try {
    visionClient = new vision.ImageAnnotatorClient();
    console.log('Google Cloud Vision OCR Client initialized.');
  } catch (error) {
    console.log('Google Cloud Vision client initialization skipped (no credentials found). Tesseract.js will be used.');
  }
  return visionClient;
};

/**
 * Performs OCR on a file path, using Google Cloud Vision if available,
 * falling back to Tesseract.js if not or if the cloud request fails.
 * 
 * @param {string} filePath - Absolute or relative path to the uploaded image file
 * @returns {Promise<string>} The raw text extracted from the receipt
 */
export async function performOCR(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`OCR error: File does not exist at ${filePath}`);
  }

  // Attempt using Google Vision if initialized
  const client = initVisionClient();
  if (client) {
    try {
      console.log(`Sending image ${filePath} to Google Cloud Vision API...`);
      const [result] = await client.textDetection(filePath);
      const detections = result.textAnnotations;
      if (detections && detections.length > 0) {
        console.log('Google Cloud Vision successfully extracted text.');
        return detections[0].description;
      }
    } catch (error) {
      // Vision API failed (often due to missing project credentials/API disabled)
      console.warn('Google Vision OCR failed (credentials may be invalid or API disabled). Trying Tesseract.js fallback. Error:', error.message);
    }
  }

  // Tesseract.js Fallback
  try {
    console.log(`Running local Tesseract.js OCR on ${filePath}...`);
    const { data: { text } } = await Tesseract.recognize(filePath, 'eng', {
      logger: m => console.log(`[Tesseract OCR] ${m.status}: ${(m.progress * 100).toFixed(0)}%`)
    });
    console.log('Tesseract.js successfully extracted text.');
    return text;
  } catch (error) {
    console.error('Tesseract.js OCR failed:', error.message);
    throw new Error(`Failed to extract text from receipt using both Vision and Tesseract: ${error.message}`);
  }
}

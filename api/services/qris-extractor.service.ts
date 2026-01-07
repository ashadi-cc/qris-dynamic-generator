/**
 * Service for extracting QRIS text from images
 */
import jsQR from 'jsqr';
import { createCanvas, loadImage } from 'canvas';
import { validateQrisString } from '../utils/qris.utils.js';

export interface QrisExtractionResult {
  success: boolean;
  qrisText?: string;
  message?: string;
}

/**
 * Extract QRIS text from image buffer
 */
export const extractQrisFromImage = async (imageBuffer: Buffer): Promise<QrisExtractionResult> => {
  try {
    // Load image using node-canvas
    const image = await loadImage(imageBuffer);
    
    // Create canvas and draw image
    const canvas = createCanvas(image.width, image.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    
    // Get image data
    const imageData = ctx.getImageData(0, 0, image.width, image.height);
    
    // Decode QR code using jsQR
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: "dontInvert",
    });
    
    if (!code || !code.data) {
      return {
        success: false,
        message: 'Could not find a QR code in the image'
      };
    }
    
    // Validate the extracted QRIS string
    const validation = validateQrisString(code.data);
    if (!validation.valid) {
      return {
        success: false,
        message: validation.message || 'Invalid QRIS code detected'
      };
    }
    
    return {
      success: true,
      qrisText: code.data,
      message: 'QRIS successfully extracted'
    };
  } catch (error) {
    console.error('Error extracting QRIS from image:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to process image'
    };
  }
};

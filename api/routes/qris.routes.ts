/**
 * QRIS API Routes
 */
import express, { Request, Response } from 'express';
import multer from 'multer';
import { authenticateApiKey } from '../middleware/auth.middleware.js';
import { extractQrisFromImage } from '../services/qris-extractor.service.js';
import { generateDynamicQris, parseMerchantName, validateQrisString } from '../utils/qris.utils.js';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'));
    }
    cb(null, true);
  }
});

/**
 * POST /api/qris/extract
 * Extract QRIS text from uploaded image
 * Requires API key authentication
 */
router.post('/extract', authenticateApiKey, upload.single('image'), async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'No image file uploaded. Please provide an image file in the "image" field.'
      });
      return;
    }

    const result = await extractQrisFromImage(req.file.buffer);
    
    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    // Get merchant name if extraction was successful
    const merchantName = result.qrisText ? parseMerchantName(result.qrisText) : undefined;

    res.json({
      success: true,
      message: result.message,
      data: {
        qrisText: result.qrisText,
        merchantName: merchantName
      }
    });
  } catch (error) {
    console.error('Error in /extract endpoint:', error);
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error'
    });
  }
});

/**
 * POST /api/qris/generate
 * Generate dynamic QRIS from static QRIS text
 * Requires API key authentication
 * Body: { staticQris: string, amount?: number, feeType?: 'Persentase' | 'Rupiah', feeValue?: number }
 */
router.post('/generate', authenticateApiKey, async (req: Request, res: Response): Promise<void> => {
  try {
    const { staticQris, amount, feeType, feeValue } = req.body;

    // Validate required field
    if (!staticQris) {
      res.status(400).json({
        success: false,
        message: 'staticQris field is required'
      });
      return;
    }

    // Validate static QRIS
    const validation = validateQrisString(staticQris);
    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message || 'Invalid static QRIS data'
      });
      return;
    }

    // Validate fee type if provided
    if (feeType && feeType !== 'Persentase' && feeType !== 'Rupiah') {
      res.status(400).json({
        success: false,
        message: 'feeType must be either "Persentase" or "Rupiah"'
      });
      return;
    }

    // Generate dynamic QRIS
    const dynamicQris = generateDynamicQris(staticQris, amount, feeType, feeValue);
    const merchantName = parseMerchantName(staticQris);

    res.json({
      success: true,
      message: 'Dynamic QRIS generated successfully',
      data: {
        dynamicQris: dynamicQris,
        merchantName: merchantName,
        amount: amount,
        feeType: feeType,
        feeValue: feeValue
      }
    });
  } catch (error) {
    console.error('Error in /generate endpoint:', error);
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error'
    });
  }
});

/**
 * GET /api/qris/health
 * Health check endpoint
 */
router.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'QRIS API is running',
    timestamp: new Date().toISOString()
  });
});

export default router;

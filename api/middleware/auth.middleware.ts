/**
 * Authentication middleware for API key validation
 */
import { Request, Response, NextFunction } from 'express';

/**
 * Middleware to validate API key from request headers
 * Expects API key in 'X-API-Key' or 'Authorization' header
 */
export const authenticateApiKey = (req: Request, res: Response, next: NextFunction): void => {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    console.error('API_KEY is not set in environment variables');
    res.status(500).json({
      success: false,
      message: 'Server configuration error'
    });
    return;
  }

  // Check for API key in headers (X-API-Key or Authorization)
  const providedKey = req.headers['x-api-key'] || 
                     (req.headers['authorization']?.replace('Bearer ', ''));

  if (!providedKey) {
    res.status(401).json({
      success: false,
      message: 'API key is required. Please provide it in X-API-Key or Authorization header.'
    });
    return;
  }

  if (providedKey !== apiKey) {
    res.status(403).json({
      success: false,
      message: 'Invalid API key'
    });
    return;
  }

  // API key is valid, proceed to the next middleware/route handler
  next();
};

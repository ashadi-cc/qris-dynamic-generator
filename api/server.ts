/**
 * QRIS API Server
 * Main entry point for the API
 */
import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import qrisRoutes from './routes/qris.routes.js';

const app = express();
const PORT = process.env.PORT || 54100;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware (allow all origins for development)
app.use((req: Request, res: Response, next: NextFunction) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  
  next();
});

// Routes
app.use('/api/qris', qrisRoutes);

// Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'QRIS Dynamic Generator API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/qris/health',
      extract: 'POST /api/qris/extract (multipart/form-data with "image" field)',
      generate: 'POST /api/qris/generate (JSON body: { staticQris, amount?, feeType?, feeValue? })'
    }
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 QRIS API Server is running on http://localhost:${PORT}`);
  console.log(`📝 API Documentation available at http://localhost:${PORT}`);
  console.log(`\nAvailable endpoints:`);
  console.log(`  - GET  http://localhost:${PORT}/api/qris/health`);
  console.log(`  - POST http://localhost:${PORT}/api/qris/extract`);
  console.log(`  - POST http://localhost:${PORT}/api/qris/generate`);
});

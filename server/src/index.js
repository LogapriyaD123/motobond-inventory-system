import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { connectDatabase } from './config/db.js';
import Product from './models/Product.js';
import { seedDatabase } from './seed/seedData.js';
import productRoutes from './routes/productRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(compression());
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      // Allow Render/Vercel preview deployments if matching host pattern or fallback cleanly
      if (origin.endsWith('.vercel.app') || origin.endsWith('.onrender.com')) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

app.get('/api/health', async (_req, res) => {
  const productCount = await Product.countDocuments();
  res.json({
    status: 'ok',
    company: 'Motobond Industries',
    productCount,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/products', productRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/enquiries', enquiryRoutes);

// Serve built frontend when client/dist exists (single-service Render deployment)
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath, { maxAge: '7d' }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// 404 for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  console.error('[Motobond API Error]:', err);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(' ') });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid identifier format for ${err.path}.` });
  }
  if (err.code === 11000) {
    const key = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ message: `Duplicate value for ${key}.` });
  }

  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
});

async function startServer() {
  await connectDatabase();

  if (process.env.AUTO_SEED !== 'false') {
    const existingCount = await Product.countDocuments();
    if (existingCount === 0) {
      console.log('[Motobond Server] Empty database detected — seeding 224 tape products...');
      const summary = await seedDatabase({ clearExisting: false });
      console.log('[Motobond Server] Auto-seed complete:', summary);
    }
  }

  app.listen(PORT, () => {
    console.log(`[Motobond Industries Server] Running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Motobond Server] Fatal startup error:', err);
  process.exit(1);
});

require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const fs = require('fs');
const { encrypt } = require('node-qpdf2');
const { upload, autoCleanup } = require('./middleware/tempUpload');

const app = express();
const PORT = process.env.PORT || 5000;

// Allow both production domain and local dev
const ALLOWED_ORIGINS = [
  process.env.FRONTEND_URL,
  'https://kitflowz.online',
  'https://kitflowz.online',
  'http://localhost:5173',
].filter(Boolean);

// Trust reverse proxy (Render/Railway/Cloudflare) so IP rate-limiting works accurately
app.set('trust proxy', 1);

// 1. Set secure HTTP headers
app.use(helmet());

// 2. Strict CORS origin check
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
);

// 3. General API limiter: 60 requests per 15 mins per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again after 15 minutes.' },
});
app.use('/api/', apiLimiter);

// 4. Stricter limiter for CPU-heavy PDF encryption: 15 requests per 15 mins per IP
const pdfProtectLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'PDF protection rate limit reached. Please wait a few minutes.' },
});

// 5. Limit JSON payload size to 512 KB
app.use(express.json({ limit: '512kb' }));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    security: 'Helmet + Strict CORS + Proxy RateLimit active',
    storage: 'Zero-storage temp pipeline ready',
  });
});

// Zero-storage file inspection route
app.post('/api/file/inspect', upload.single('file'), autoCleanup, (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }

  res.json({
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    note: 'File processed in temp storage and deleted immediately.',
  });
});

// #9 PDF Protector route with strict validation & guaranteed cleanup
app.post(
  '/api/pdf/protect',
  pdfProtectLimiter,
  upload.single('file'),
  autoCleanup,
  async (req, res) => {
    const outPath = req.file ? `${req.file.path}-protected.pdf` : null;

    try {
      const password = typeof req.body.password === 'string' ? req.body.password : '';

      if (!req.file || !password) {
        return res.status(400).json({ error: 'PDF file and password are required.' });
      }

      if (req.file.mimetype !== 'application/pdf') {
        return res.status(400).json({ error: 'Only valid PDF files are allowed.' });
      }

      if (password.length < 1 || password.length > 128) {
        return res.status(400).json({ error: 'Password must be between 1 and 128 characters.' });
      }

      await encrypt({
        input: req.file.path,
        output: outPath,
        password,
      });

      const safeFilename = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');

      res.download(outPath, `protected-${safeFilename}`, () => {
        if (outPath) fs.unlink(outPath, () => {});
      });
    } catch (err) {
      if (outPath) fs.unlink(outPath, () => {});
      res.status(500).json({ error: 'Encryption failed. Please verify the PDF is not corrupted.' });
    }
  }
);

// Global error handler (never leak internal stack traces to users)
app.use((err, req, res, next) => {
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ error: 'Access denied.' });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File exceeds the 25MB limit.' });
  }
  console.error(err.message);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Secure KitFlowz backend running on http://localhost:${PORT}`);
});

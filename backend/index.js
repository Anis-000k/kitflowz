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
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// 1. Set secure HTTP headers
app.use(helmet());

// 2. Allow requests only from the KitFlowz frontend
app.use(
  cors({
    origin: FRONTEND_URL,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
);

// 3. Limit each IP to 100 API requests every 15 minutes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again after 15 minutes.' },
});
app.use('/api/', apiLimiter);

// 4. Limit JSON payload size to 1 MB
app.use(express.json({ limit: '1mb' }));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    security: 'Helmet + CORS + RateLimit active',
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

// #9 PDF Protector route (encrypts PDF with user password & deletes temp files immediately)
app.post('/api/pdf/protect', upload.single('file'), autoCleanup, async (req, res) => {
  try {
    if (!req.file || !req.body.password) {
      return res.status(400).json({ error: 'PDF file and password are required.' });
    }

    const outPath = `${req.file.path}-protected.pdf`;

    await encrypt({
      input: req.file.path,
      output: outPath,
      password: req.body.password,
    });

    res.download(outPath, `protected-${req.file.originalname}`, () => {
      fs.unlink(outPath, () => {});
    });
  } catch (err) {
    res.status(500).json({ error: 'Encryption failed: ' + err.message });
  }
});

// Global error handler
app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File exceeds the 25MB limit.' });
  }
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Secure KitFlowz backend running on http://localhost:${PORT}`);
});

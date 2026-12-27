const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const TEMP_DIR = path.join(__dirname, '..', 'temp');

// 1. Automatically create backend/temp/ if it doesn't exist yet
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

// 2. Give every uploaded file a unique random name with a sanitized extension
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, TEMP_DIR),
  filename: (req, file, cb) => {
    const rawExt = path.extname(file.originalname).toLowerCase();
    const safeExt = /^\.[a-z0-9]{1,8}$/.test(rawExt) ? rawExt : '.bin';
    const uniqueName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${safeExt}`;
    cb(null, uniqueName);
  },
});

// 3. Enforce strict limits: max 25 MB, max 1 file, max 5 text fields
const upload = multer({
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 1,
    fields: 5,
    fieldSize: 1024,
  },
});

// 4. Delete the uploaded temp file immediately once the API sends its response
const autoCleanup = (req, res, next) => {
  const cleanup = () => {
    const files = [];
    if (req.file) files.push(req.file.path);
    if (Array.isArray(req.files)) files.push(...req.files.map((f) => f.path));

    files.forEach((filePath) => {
      fs.unlink(filePath, (err) => {
        if (err && err.code !== 'ENOENT') {
          console.error('Failed to delete temp file:', filePath, err.message);
        }
      });
    });
  };

  res.on('finish', cleanup);
  res.on('close', cleanup);
  next();
};

// 5. Safety sweep: every 5 minutes, delete any leftover files older than 10 minutes
const sweepTimer = setInterval(() => {
  fs.readdir(TEMP_DIR, (err, files) => {
    if (err) return;
    const now = Date.now();
    files.forEach((file) => {
      const filePath = path.join(TEMP_DIR, file);
      fs.stat(filePath, (statErr, stats) => {
        if (!statErr && now - stats.mtimeMs > 10 * 60 * 1000) {
          fs.unlink(filePath, () => {});
        }
      });
    });
  });
}, 5 * 60 * 1000);

sweepTimer.unref();

module.exports = { upload, autoCleanup };

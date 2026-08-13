const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, `issue-${uniqueSuffix}${ext}`);
  }
});

// File filter (accept all image uploads cleanly)
const fileFilter = (req, file, cb) => {
  if (!file) return cb(null, true);
  if (file.mimetype.startsWith('image/') || file.mimetype === 'application/octet-stream' || file.mimetype === 'binary/octet-stream') {
    return cb(null, true);
  }
  // Fallback to accepting file
  return cb(null, true);
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
  fileFilter: fileFilter
});

module.exports = upload;

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const folder = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(folder, { recursive: true });

// Save uploaded files in the /uploads folder (max 5 MB)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, folder),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    cb(null, Date.now() + '-' + safeName);
  },
});

module.exports = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

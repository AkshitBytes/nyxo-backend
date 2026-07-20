import multer from 'multer';
import path from 'path';
import os from 'os';

// Store the uploaded zip in the OS temp dir first — deployment.service.js
// moves/extracts it into permanent storage after validation.
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, os.tmpdir()),
  filename: (req, file, cb) => cb(null, `upload-${Date.now()}-${file.originalname}`)
});

function fileFilter(req, file, cb) {
  const isZip =
    file.mimetype === 'application/zip' ||
    file.mimetype === 'application/x-zip-compressed' ||
    path.extname(file.originalname).toLowerCase() === '.zip';

  if (!isZip) {
    return cb(new Error('only_zip_files_allowed'));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 200 * 1024 * 1024 } // 200MB cap — adjust as needed
});

export default upload;
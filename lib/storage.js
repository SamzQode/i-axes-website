const fs = require("fs");
const path = require("path");

function getUploadDir() {
  return process.env.UPLOAD_DIR || path.join(__dirname, "..", "uploads");
}

function ensureUploadDir() {
  const uploadDir = getUploadDir();
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  return uploadDir;
}

function deleteStoredFile(storagePath) {
  if (!storagePath) return;

  try {
    if (fs.existsSync(storagePath)) {
      fs.unlinkSync(storagePath);
    }
  } catch (error) {
    console.error("Failed to delete stored file:", error);
  }
}

module.exports = { getUploadDir, ensureUploadDir, deleteStoredFile };

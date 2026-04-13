const fs = require("fs");
const path = require("path");
const ffmpeg = require("fluent-ffmpeg");

const VIDEO_FOLDER = path.join(__dirname, "../videos");

const deleteFile = (fileName) => {
  if (!fileName) return;

  const filePath = path.join(__dirname, "../images", fileName);
  fs.unlink(filePath, (err) => {
    if (err) {
      console.error(`❌ Failed to delete file: ${filePath}`, err);
    } else {
      console.log(`✅ File deleted: ${filePath}`);
    }
  });
};

const getFolderSize = (folderPath) => {
  const files = fs.readdirSync(folderPath);
  let totalSize = 0;

  files.forEach((file) => {
    const filePath = path.join(folderPath, file);
    const stats = fs.statSync(filePath);
    if (stats.isFile()) {
      totalSize += stats.size; // in bytes
    }
  });

  return totalSize;
};

// ✅ Delete a video file safely
const deleteVideoFile = (fileName) => {
  if (!fileName) return;
  const filePath = path.join(VIDEO_FOLDER, fileName);

  fs.unlink(filePath, (err) => {
    if (err) {
      console.error(`❌ Failed to delete video: ${filePath}`, err);
    } else {
      console.log(`✅ Deleted video: ${filePath}`);
    }
  });
};

const generateVideoThumbnail = (videoPath, filename) => {
  return new Promise((resolve, reject) => {
    const thumbName = `${Date.now()}-${filename}.jpg`;
    const outputPath = path.join("images", thumbName);

    ffmpeg(videoPath)
      .screenshots({
        count: 1,
        folder: "images",
        filename: thumbName,
        size: "720x1280",
        timemarks: ["00:00:02"]
      })
      .on("end", () => resolve(thumbName))
      .on("error", reject);
  });
};


module.exports = { deleteFile, getFolderSize, deleteVideoFile,generateVideoThumbnail };

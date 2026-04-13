const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");

router.get("/video/:filename", (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, "../../..", "videos", filename);

  // ✅ Check file existence before sending
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: "Video not found" });
  }

  // ✅ Use sendFile safely
  res.sendFile(filePath, (err) => {
    if (err) {
      console.error("❌ Error sending video:", err.message);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: "Error sending video" });
      }
    }
  });
});

module.exports = router;

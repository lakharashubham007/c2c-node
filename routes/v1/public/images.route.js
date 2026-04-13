const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");

//genral images api
router.get("/image/:filename", (req, res) => {
    const filename = req.params.filename;
    const imagesDir = path.join(__dirname, "../../..", "images");
    
    console.log("📸 Image request for:", filename);
    
    // Try exact match first
    let filePath = path.join(imagesDir, filename);
    
    if (fs.existsSync(filePath)) {
        console.log("✅ Found exact match:", filename);
        return sendImage(res, filePath, filename);
    }
    
    // If not found, search for files containing this filename
    console.log("🔍 Searching for similar filename...");
    
    try {
        const files = fs.readdirSync(imagesDir);
        
        // Try to find file that contains the requested filename
        let matchingFile = files.find(file => file.includes(filename));
        
        // If not found, try reverse - check if any part of filename matches
        if (!matchingFile) {
            const filenameParts = filename.split(/[-_]/);
            matchingFile = files.find(file => {
                return filenameParts.some(part => part.length > 5 && file.includes(part));
            });
        }
        
        if (matchingFile) {
            filePath = path.join(imagesDir, matchingFile);
            console.log("✅ Found similar match:", matchingFile);
            return sendImage(res, filePath, matchingFile);
        }
        
        // Last resort - return a placeholder image if exists
        const placeholderPath = path.join(imagesDir, "images.jpg");
        if (fs.existsSync(placeholderPath)) {
            console.log("⚠️ Using placeholder image");
            return sendImage(res, placeholderPath, "images.jpg");
        }
        
    } catch (err) {
        console.log("❌ Error searching directory:", err.message);
    }
    
    // If still not found, return 404
    console.log("❌ Image not found:", filename);
    return res.status(404).json({ 
        success: false, 
        message: "Image not found",
        requestedFile: filename 
    });
});

function sendImage(res, filePath, filename) {
    // Determine content type based on extension
    const ext = path.extname(filename).toLowerCase();
    const contentTypes = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.avif': 'image/avif',
        '.svg': 'image/svg+xml'
    };
    
    const contentType = contentTypes[ext] || 'image/jpeg';
    
    // Set proper headers for images
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 1 day
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    
    // Send the image as a response
    res.sendFile(filePath, (err) => {
        if (err) {
            console.log("❌ Error sending image:", err.message);
            res.status(500).json({ 
                success: false, 
                message: "Error sending image",
                error: err.message 
            });
        } else {
            console.log("✅ Image sent successfully:", filename);
        }
    });
}

module.exports = router;

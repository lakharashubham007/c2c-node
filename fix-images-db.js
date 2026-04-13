const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cut2cut';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const newsSchema = new mongoose.Schema({}, { strict: false });
const News = mongoose.model('News', newsSchema, 'news');

async function fixImages() {
  try {
    console.log('🔧 Starting image fix...\n');
    console.log('📡 Connected to MongoDB:', MONGODB_URI);
    console.log('');
    
    // Get all images from folder
    const imagesDir = path.join(__dirname, 'images');
    
    if (!fs.existsSync(imagesDir)) {
      console.log('❌ Images folder not found!');
      console.log('📁 Expected path:', imagesDir);
      process.exit(1);
    }
    
    const availableImages = fs.readdirSync(imagesDir).filter(file => {
      return file.match(/\.(jpg|jpeg|png|webp|avif|gif)$/i);
    });
    
    console.log(`📁 Found ${availableImages.length} images in folder\n`);
    
    if (availableImages.length === 0) {
      console.log('⚠️  No images found in folder!');
      process.exit(1);
    }
    
    // Get all news
    const allNews = await News.find({});
    console.log(`📰 Found ${allNews.length} news articles\n`);
    
    let fixed = 0;
    let alreadyCorrect = 0;
    let usedPlaceholder = 0;
    
    // Use the most recent image as default placeholder
    const placeholderImage = availableImages.sort().reverse()[0];
    console.log(`🖼️  Using placeholder: ${placeholderImage}\n`);
    console.log('─'.repeat(80));
    
    for (let i = 0; i < allNews.length; i++) {
      const news = allNews[i];
      const coverImage = news.cover_image || news.thumbnail;
      
      console.log(`\n[${i + 1}/${allNews.length}] Processing: ${news.title?.substring(0, 40)}...`);
      
      if (!coverImage) {
        console.log(`   ⚠️  No image field`);
        news.cover_image = placeholderImage;
        await news.save();
        console.log(`   ✅ Set placeholder: ${placeholderImage}`);
        usedPlaceholder++;
        continue;
      }
      
      // Check if image exists
      const imagePath = path.join(imagesDir, coverImage);
      
      if (fs.existsSync(imagePath)) {
        console.log(`   ✅ Image exists: ${coverImage}`);
        alreadyCorrect++;
      } else {
        console.log(`   ❌ Missing: ${coverImage}`);
        
        // Strategy 1: Try exact filename without extension
        const baseFilename = coverImage.replace(/\.(jpg|jpeg|png|webp|avif|gif)$/i, '');
        let foundImage = availableImages.find(img => {
          const imgBase = img.replace(/\.(jpg|jpeg|png|webp|avif|gif)$/i, '');
          return imgBase === baseFilename;
        });
        
        // Strategy 2: Try to find by timestamp (first part before dash)
        if (!foundImage) {
          const timestamp = coverImage.split('-')[0];
          if (timestamp && timestamp.length > 10) {
            foundImage = availableImages.find(img => img.startsWith(timestamp));
          }
        }
        
        // Strategy 3: Try to find by suffix (last part before extension)
        if (!foundImage) {
          const suffix = coverImage.split('_').pop()?.replace(/\.(jpg|jpeg|png|webp|avif|gif)$/i, '');
          if (suffix && suffix.length > 2) {
            foundImage = availableImages.find(img => {
              const imgSuffix = img.split('_').pop()?.replace(/\.(jpg|jpeg|png|webp|avif|gif)$/i, '');
              return imgSuffix === suffix;
            });
          }
        }
        
        if (foundImage) {
          console.log(`   🔄 Found match: ${foundImage}`);
          news.cover_image = foundImage;
          await news.save();
          console.log(`   ✅ Updated successfully`);
          fixed++;
        } else {
          // Use placeholder
          news.cover_image = placeholderImage;
          await news.save();
          console.log(`   ⚠️  Using placeholder: ${placeholderImage}`);
          usedPlaceholder++;
        }
      }
    }
    
    console.log('─'.repeat(80));
    console.log('\n========================================');
    console.log('✅ Image Fix Complete!');
    console.log('========================================');
    console.log(`✅ Already Correct: ${alreadyCorrect}`);
    console.log(`🔄 Fixed with Similar: ${fixed}`);
    console.log(`⚠️  Used Placeholder: ${usedPlaceholder}`);
    console.log(`📊 Total Processed: ${allNews.length}`);
    console.log('========================================\n');
    
    console.log('🎉 All news articles now have valid images!');
    console.log('🚀 Restart your backend: node index.js\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('✅ MongoDB connected successfully\n');
  fixImages();
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

mongoose.connection.on('disconnected', () => {
  console.log('📡 MongoDB disconnected');
});

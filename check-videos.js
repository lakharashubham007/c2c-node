const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URL).then(async () => {
  const VideoNews = require('./models/videoNews.model').VideoNews;
  
  const videos = await VideoNews.find({}).select('title isPublished publishedAt');
  
  console.log('Total videos:', videos.length);
  console.log('Published videos:', videos.filter(v => v.isPublished).length);
  console.log('\nAll Videos:');
  
  videos.forEach(v => {
    console.log(`- ${v.title}`);
    console.log(`  Published: ${v.isPublished}`);
    console.log(`  Date: ${v.publishedAt}`);
    console.log('');
  });
  
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

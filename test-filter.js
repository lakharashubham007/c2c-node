const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URL).then(async () => {
  const { newsService } = require('./services');
  const { Category } = require('./models');
  
  console.log('=== Testing Filter ===\n');
  
  // Get all news
  console.log('1. All News:');
  const allNews = await newsService.getPublicNews();
  console.log(`   Total: ${allNews.length} news\n`);
  
  // Get Sports category ID
  const sportsCategory = await Category.findOne({ categoryName: 'Sports' });
  if (sportsCategory) {
    console.log(`2. Sports News (ID: ${sportsCategory._id}):`);
    const sportsNews = await newsService.getPublicNews(sportsCategory._id);
    console.log(`   Total: ${sportsNews.length} news`);
    sportsNews.forEach(n => console.log(`   - ${n.title.substring(0, 60)}...`));
  }
  
  console.log('\n3. Women & Child Safety News:');
  const womenCategory = await Category.findOne({ categoryName: 'Women & Child Safety' });
  if (womenCategory) {
    const womenNews = await newsService.getPublicNews(womenCategory._id);
    console.log(`   Total: ${womenNews.length} news`);
    womenNews.forEach(n => console.log(`   - ${n.title.substring(0, 60)}...`));
  }
  
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

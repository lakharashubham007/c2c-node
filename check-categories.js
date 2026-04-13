const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URL).then(async () => {
  const { News } = require('./models');
  const { Category } = require('./models');
  
  console.log('=== CATEGORIES ===');
  const categories = await Category.find({}).select('_id categoryName');
  categories.forEach(cat => {
    console.log(`${cat._id} - ${cat.categoryName}`);
  });
  
  console.log('\n=== NEWS WITH CATEGORIES ===');
  const news = await News.find({})
    .populate('categoryId', 'categoryName')
    .select('title categoryId')
    .limit(10);
  
  news.forEach(n => {
    const catName = n.categoryId?.categoryName || 'NO CATEGORY';
    console.log(`${n.title.substring(0, 50)}... -> ${catName}`);
  });
  
  console.log('\n=== NEWS COUNT BY CATEGORY ===');
  for (const cat of categories) {
    const count = await News.countDocuments({ categoryId: cat._id });
    console.log(`${cat.categoryName}: ${count} news`);
  }
  
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URL).then(async () => {
  const { News, Category } = require('./models');
  
  const sportsCategory = await Category.findOne({ categoryName: 'Sports' });
  console.log('Sports Category ID:', sportsCategory._id);
  
  const sportsNews = await News.find({ categoryId: sportsCategory._id })
    .select('title isPublished publishDateTime expireDateTime');
  
  console.log('\nSports News:');
  sportsNews.forEach(n => {
    console.log(`\nTitle: ${n.title}`);
    console.log(`Published: ${n.isPublished}`);
    console.log(`Publish Date: ${n.publishDateTime}`);
    console.log(`Expire Date: ${n.expireDateTime}`);
    console.log(`Is Future: ${n.publishDateTime > new Date()}`);
  });
  
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

const axios = require('axios');

const BASE_URL = 'http://192.168.1.7:8087/v1';

async function testVideoAPI() {
  try {
    console.log('Testing Video News API...');
    console.log('URL:', `${BASE_URL}/public/videoNews/video-news`);
    
    const response = await axios.get(`${BASE_URL}/public/videoNews/video-news`);
    
    console.log('\nAPI Response:');
    console.log('Status:', response.status);
    console.log('Success:', response.data.success);
    console.log('Results count:', response.data.results?.length || 0);
    
    if (response.data.results && response.data.results.length > 0) {
      console.log('\nFirst video:');
      console.log(JSON.stringify(response.data.results[0], null, 2));
    }
  } catch (error) {
    console.error('Error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testVideoAPI();

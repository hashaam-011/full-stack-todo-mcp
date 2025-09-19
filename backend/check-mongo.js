const mongoose = require('mongoose');

console.log('🔍 Checking MongoDB connection...');

mongoose.connect('mongodb://localhost:27017/test', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 3000,
})
.then(() => {
  console.log('✅ MongoDB is running and accessible');
  console.log('🚀 You can use: npm run dev');
  process.exit(0);
})
.catch(err => {
  console.log('❌ MongoDB is not running or not accessible');
  console.log('💡 Solutions:');
  console.log('   1. Install and start MongoDB');
  console.log('   2. Use standalone version: npm run standalone');
  console.log('   3. Use MongoDB Atlas (cloud database)');
  console.log('\n🔧 Error details:', err.message);
  process.exit(1);
});
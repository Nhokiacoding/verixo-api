const fs = require('fs');
const path = require('path');

function setupAPIToken() {
  console.log('🔧 BlissDigitals API Token Setup');
  console.log('=' .repeat(40));
  
  const token = process.argv[2];
  
  if (!token) {
    console.log('❌ Please provide your API token:');
    console.log('   node setup-api-token.js YOUR_TOKEN_HERE');
    console.log('\n💡 How to get your token:');
    console.log('   1. Visit https://blissdigitals.com');
    console.log('   2. Login to your account');
    console.log('   3. Go to API/Developer section');
    console.log('   4. Copy your API token');
    console.log('   5. Run: node setup-api-token.js YOUR_TOKEN');
    return;
  }
  
  try {
    // Update backend .env
    const backendEnvPath = path.join(__dirname, 'backend', '.env');
    let backendEnv = fs.readFileSync(backendEnvPath, 'utf8');
    
    // Replace the API token line
    backendEnv = backendEnv.replace(
      /BLISS_API_TOKEN=.*/,
      `BLISS_API_TOKEN=${token}`
    );
    
    fs.writeFileSync(backendEnvPath, backendEnv);
    console.log('✅ Updated backend/.env');
    
    // Update frontend .env
    const frontendEnvPath = path.join(__dirname, 'frontend', '.env');
    let frontendEnv = fs.readFileSync(frontendEnvPath, 'utf8');
    
    // Replace the API token line
    frontendEnv = frontendEnv.replace(
      /REACT_APP_API_TOKEN=.*/,
      `REACT_APP_API_TOKEN=${token}`
    );
    
    fs.writeFileSync(frontendEnvPath, frontendEnv);
    console.log('✅ Updated frontend/.env');
    
    console.log('\n🎉 API token configured successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Test the API: cd backend && node test-api-integration.js');
    console.log('2. Start backend: cd backend && npm start');
    console.log('3. Start frontend: cd frontend && npm run dev');
    
  } catch (error) {
    console.error('❌ Error updating .env files:', error.message);
    console.log('\n💡 Manual setup:');
    console.log(`   Add this to backend/.env: BLISS_API_TOKEN=${token}`);
    console.log(`   Add this to frontend/.env: REACT_APP_API_TOKEN=${token}`);
  }
}

setupAPIToken();
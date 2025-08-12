import { instagramAuthService } from './src/modules/instagram/services/authService.js';
import { instagramAuthService as enhancedAuthService } from './src/modules/instagram/services/enhancedAuthService.js';

console.log('🔍 Testing Auth URL Generation...\n');

console.log('📍 Legacy Auth Service:');
try {
  const legacyUrl = instagramAuthService.generateAuthUrl('test_user_123');
  console.log('URL:', legacyUrl);
} catch (error) {
  console.log('ERROR:', error.message);
}

console.log('\n📍 Enhanced Auth Service:');
try {
  const enhancedUrl = enhancedAuthService.generateAuthUrl('test_user_123');
  console.log('URL:', enhancedUrl);
} catch (error) {
  console.log('ERROR:', error.message);
}

console.log('\n🔧 Configuration Check:');
console.log('Environment Variables:');
console.log('- SOCIAL_CLIENT_ID:', process.env.SOCIAL_CLIENT_ID || 'NOT SET');
console.log('- SOCIAL_REDIRECT_URI:', process.env.SOCIAL_REDIRECT_URI || 'NOT SET');
console.log('- INSTAGRAM_REDIRECT_URI:', process.env.INSTAGRAM_REDIRECT_URI || 'NOT SET');

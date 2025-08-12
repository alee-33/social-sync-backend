#!/bin/bash

# Instagram Authentication Test Script
echo "🔍 Testing Instagram Authentication Configuration..."

# Check if server is running
echo "📡 Checking server health..."
curl -s http://localhost:5000/api/v1/instagram/health | jq '.' 2>/dev/null || echo "Server not running or jq not installed"

echo ""
echo "🔐 Testing authentication URL generation..."

# Test auth URL generation (this should redirect to Facebook OAuth)
echo "Auth URL endpoint: http://localhost:5000/api/v1/instagram/auth/init/test_user_123"

echo ""
echo "🧪 Testing required Facebook App URLs..."
echo "1. Privacy Policy: http://localhost:5000/privacy-policy"
echo "2. Terms of Service: http://localhost:5000/terms-conditions"
echo "3. Data Deletion: http://localhost:5000/deletion/test123"

echo ""
echo "� Facebook App Settings to Update:"
echo "Go to: https://developers.facebook.com/apps/3955203567958075/fb-login/settings/"
echo ""
echo "Valid OAuth Redirect URIs (use THESE EXACT URLs):"
echo "  http://localhost:5000/api/v1/instagram/auth/callback"
echo "  http://localhost:5000/api/v1/instagram/callback"
echo "  http://localhost:5000/"
echo ""
echo "⚠️  IMPORTANT: Use http:// NOT https:// for localhost"

echo ""
echo "🔧 App Domains Setting:"
echo "Go to: https://developers.facebook.com/apps/3955203567958075/settings/basic/"
echo "App Domains: localhost"

echo ""
echo "🎯 To test manually:"
echo "1. Update Facebook app settings with URLs above"
echo "2. Start the server: npm run dev"
echo "3. Visit: http://localhost:5000/api/v1/instagram/auth/init/test_user_123"
echo "4. Should redirect to Facebook OAuth (HTTP, not HTTPS)"
echo "5. After auth, should return to callback without SSL errors"

#!/bin/bash

# 🚀 Instagram Business API Quick Setup & Test Script
# This script will help you set up and test Instagram CRUD operations

echo "🚀 INSTAGRAM BUSINESS API SETUP & TEST SCRIPT"
echo "=============================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: Please run this script from the backend directory${NC}"
    echo "Run: cd /home/abdullah-khawar/Documents/REVENGERS/backend"
    exit 1
fi

echo -e "${BLUE}📍 Current Directory: $(pwd)${NC}"
echo ""

# Step 1: Check environment variables
echo -e "${YELLOW}🔧 STEP 1: Checking Environment Configuration${NC}"
echo "----------------------------------------"

if [ -f ".env" ]; then
    echo -e "${GREEN}✅ .env file found${NC}"
    
    # Check for required variables
    if grep -q "SOCIAL_CLIENT_ID" .env && grep -q "SOCIAL_CLIENT_SECRET" .env; then
        CLIENT_ID=$(grep "SOCIAL_CLIENT_ID" .env | head -1 | cut -d'=' -f2)
        echo -e "${GREEN}✅ Instagram App ID found: ${CLIENT_ID}${NC}"
    else
        echo -e "${RED}❌ Missing Instagram App credentials in .env${NC}"
        echo "Please add SOCIAL_CLIENT_ID and SOCIAL_CLIENT_SECRET to .env file"
    fi
    
    if grep -q "OPENAI_API_KEY" .env; then
        echo -e "${GREEN}✅ OpenAI API key found${NC}"
    else
        echo -e "${YELLOW}⚠️  OpenAI API key not found (optional)${NC}"
    fi
else
    echo -e "${RED}❌ .env file not found${NC}"
    echo "Creating sample .env file..."
    cat > .env << EOL
# Instagram Business API Configuration
SOCIAL_CLIENT_ID=your_app_id_here
SOCIAL_CLIENT_SECRET=your_app_secret_here
SOCIAL_REDIRECT_URI=http://localhost:5000/api/v1/instagram/callback

# OpenAI API Key (optional)
OPENAI_API_KEY=your_openai_key_here

# Server Configuration
PORT=5000

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/revengers
EOL
    echo -e "${YELLOW}📄 Created .env file - please fill in your credentials${NC}"
fi

echo ""

# Step 2: Install dependencies
echo -e "${YELLOW}🔧 STEP 2: Installing Dependencies${NC}"
echo "--------------------------------"

if [ -d "node_modules" ]; then
    echo -e "${GREEN}✅ Node modules already installed${NC}"
else
    echo "📦 Installing npm dependencies..."
    npm install
fi

echo ""

# Step 3: Start the server
echo -e "${YELLOW}🔧 STEP 3: Starting Server${NC}"
echo "-------------------------"

echo "🚀 Starting backend server on port 5000..."
echo ""
echo -e "${BLUE}📋 Next Steps After Server Starts:${NC}"
echo "1. Open browser and go to: http://localhost:5000/api/instagram/health"
echo "2. Test authentication: http://localhost:5000/api/instagram/auth/business-login?user_id=test_user_123"
echo "3. Use the testing endpoints in INSTAGRAM_SETUP_GUIDE.md"
echo ""
echo -e "${GREEN}🎯 Server is starting... Press Ctrl+C to stop${NC}"
echo ""

# Start the server
npm run dev

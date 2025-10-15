
import http from 'http';
import mongoose from 'mongoose';
import app from './app.js';
import dotenv from 'dotenv';
 
dotenv.config();

const PORT = process.env.PORT || 5000;

// MongoDB connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/revengers';
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Connect to MongoDB before starting server
connectDB();

const server = http.createServer(app);
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔐 Auth endpoints: http://localhost:${PORT}/api/auth`);
  console.log(`🤖 Agent endpoints: http://localhost:${PORT}/api/v1/agents`);
  console.log(`🧪 Test dashboard: http://localhost:${PORT}/test-dashboard.html`);
}); 
           
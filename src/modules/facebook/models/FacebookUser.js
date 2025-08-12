import mongoose from 'mongoose';

const FacebookUserSchema = new mongoose.Schema({
  userId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  longLivedToken: {
    type: String,
    required: true
  },
  pageAccessToken: {
    type: String,
    required: true
  },
  pageId: {
    type: String,
    required: true
  },
  pageName: {
    type: String
  },
  postIds: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  tokenExpiresAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better performance
FacebookUserSchema.index({ userId: 1 });
FacebookUserSchema.index({ pageId: 1 });
FacebookUserSchema.index({ createdAt: -1 });

// Virtual for getting active status
FacebookUserSchema.virtual('isTokenValid').get(function() {
  if (!this.tokenExpiresAt) return true;
  return new Date() < this.tokenExpiresAt;
});

// Instance method to add post ID
FacebookUserSchema.methods.addPostId = function(postId) {
  if (!this.postIds.includes(postId)) {
    this.postIds.push(postId);
  }
  return this.save();
};

// Static method to find active user
FacebookUserSchema.statics.findActiveUser = function(userId) {
  return this.findOne({ userId, isActive: true });
};

export const FacebookUser = mongoose.models.FacebookUser || mongoose.model('FacebookUser', FacebookUserSchema);

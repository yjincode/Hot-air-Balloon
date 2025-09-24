const mongoose = require('mongoose');

const workspaceSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 500
  },
  ownerId: {
    type: String,
    required: true
  },
  
  // 접근 권한
  isPublic: {
    type: Boolean,
    default: false
  },
  allowedUsers: [{
    userId: String,
    role: {
      type: String,
      enum: ['owner', 'editor', 'viewer'],
      default: 'editor'
    }
  }],
  
  // 실시간 사용자
  activeUsers: [{
    userId: String,
    userName: String,
    userColor: String,
    joinedAt: Date,
    cursor: {
      x: Number,
      y: Number
    }
  }],
  
  settings: {
    maxNotes: {
      type: Number,
      default: 100,
      max: 500
    },
    allowGuestAccess: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

workspaceSchema.index({ ownerId: 1 });
workspaceSchema.index({ 'allowedUsers.userId': 1 });

module.exports = mongoose.model('Workspace', workspaceSchema);
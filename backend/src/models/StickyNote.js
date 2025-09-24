const mongoose = require('mongoose');

// 기존 프론트엔드 구조에 맞춘 단순한 스키마
const stickyNoteSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  x: {
    type: Number,
    required: true,
    min: 0,
    max: 20000
  },
  y: {
    type: Number,
    required: true,
    min: 0,
    max: 20000
  },
  width: {
    type: Number,
    required: true,
    min: 100,
    max: 2000
  },
  height: {
    type: Number,
    required: true,
    min: 100,
    max: 2000
  },
  color: {
    type: String,
    required: true,
    enum: ['#FFFE99', '#87CEEB', '#98FB98']
  },
  text: {
    type: String,
    default: '',
    maxlength: 5000
  },
  zIndex: {
    type: Number,
    default: 100,
    min: 0,
    max: 10000
  },
  
  // 실시간 협업 관련
  selectedBy: {
    type: String,
    default: null
  },
  selectedByName: {
    type: String,
    default: null
  },
  selectedByColor: {
    type: String,
    default: null
  },
  lastModified: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// 인덱스 설정
stickyNoteSchema.index({ lastModified: -1 });

module.exports = mongoose.model('StickyNote', stickyNoteSchema);
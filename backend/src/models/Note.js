const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Note name is required'],
    maxLength: [100, 'Name cannot exceed 100 characters'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  url: {
    type: String,
    required: true,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  category: {
    type: String,
    enum: ['Math', 'Physics', 'Chemistry', 'CS', 'English', 'Other'],
    default: 'Other',
  },
  tags: [{
    type: String,
    trim: true,
  }],
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  downloads: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

module.exports = mongoose.model('Note', noteSchema);

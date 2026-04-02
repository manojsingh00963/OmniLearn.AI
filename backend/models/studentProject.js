const mongoose = require('mongoose');

const studentProjectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  category: {
    type: String,
    required: true,
    enum: ['Web Development', 'Mobile Apps', 'AI/ML', 'Data Science', 'Game Development', 'Design', 'Other']
  },
  technologies: [{
    type: String,
    trim: true
  }],
  github: {
    type: String,
    trim: true,
    validate: {
      validator: function(url) {
        if (!url) return true;
        return /^https?:\/\/.+/.test(url);
      },
      message: 'Please provide a valid GitHub URL'
    }
  },
  liveDemo: {
    type: String,
    trim: true,
    validate: {
      validator: function(url) {
        if (!url) return true;
        return /^https?:\/\/.+/.test(url);
      },
      message: 'Please provide a valid live demo URL'
    }
  },
  image: {
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimetype: String
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  authorName: {
    type: String,
    required: true
  },
  authorAvatar: {
    type: String,
    default: '👤'
  },
  likes: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  featured: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Index for search
studentProjectSchema.index({
  title: 'text',
  description: 'text',
  technologies: 'text',
  category: 'text'
});

module.exports = mongoose.model('StudentProject', studentProjectSchema);

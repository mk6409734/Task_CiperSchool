const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true
  },
  question: {
    type: String,
    required: true
  },
  expectedOutput: {
    type: String,
    required: true
  },
  tables: [{
    name: String,
    schema: String
  }],
  sampleData: {
    type: mongoose.Schema.Types.Mixed
  },
  hints: [{
    type: String
  }],
  tags: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Assignment', assignmentSchema);

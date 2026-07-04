const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      required: [true, 'Project category is required'],
      enum: ['ml', 'web', 'ai', 'security'],
      default: 'ml',
    },
    tags: {
      type: [String],
      default: [],
    },
    demoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    svgMarkup: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

ProjectSchema.index({ category: 1 });
ProjectSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Project', ProjectSchema);

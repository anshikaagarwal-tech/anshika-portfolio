const express = require('express');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Validation rules for adding/updating a project
const projectValidationRules = [
  body('title').trim().notEmpty().withMessage('Title is required').escape(),
  body('description').trim().notEmpty().withMessage('Description is required').escape(),
  body('category')
    .trim()
    .isIn(['ml', 'web', 'ai', 'security'])
    .withMessage('Category must be either ml, web, ai, or security'),
  body('tags').isArray().withMessage('Tags must be an array of strings'),
  body('demoUrl').optional({ checkFalsy: true }).trim().isURL().withMessage('Demo URL must be a valid URL'),
  body('githubUrl').optional({ checkFalsy: true }).trim().isURL().withMessage('GitHub URL must be a valid URL'),
  body('imageUrl').optional({ checkFalsy: true }).trim(),
  body('svgMarkup').optional({ checkFalsy: true }).trim(),
];

// Validation helper middleware
function validateProject(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

/**
 * @route   GET /api/projects
 * @desc    Get all projects
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find({}).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (err) {
    console.error('[projects] Fetch failed:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve projects.',
    });
  }
});

/**
 * @route   POST /api/projects
 * @desc    Create a new project
 * @access  Private (Admin only)
 */
router.post('/', protect, projectValidationRules, validateProject, async (req, res) => {
  try {
    const project = await Project.create(req.body);
    return res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      data: project,
    });
  } catch (err) {
    console.error('[projects] Creation failed:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create project.',
    });
  }
});

/**
 * @route   PUT /api/projects/:id
 * @desc    Update an existing project
 * @access  Private (Admin only)
 */
router.put('/:id', protect, projectValidationRules, validateProject, async (req, res) => {
  try {
    let project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      data: project,
    });
  } catch (err) {
    console.error('[projects] Update failed:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update project.',
    });
  }
});

/**
 * @route   DELETE /api/projects/:id
 * @desc    Delete a project
 * @access  Private (Admin only)
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    await project.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully.',
    });
  } catch (err) {
    console.error('[projects] Delete failed:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete project.',
    });
  }
});

module.exports = router;

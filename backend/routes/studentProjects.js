const express = require('express');
const StudentProject = require('../models/studentProject');
const { auth } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

const router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/student-projects/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Get all approved student projects with filters
router.get('/', async (req, res) => {
  try {
    const { category, search, featured } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    let filter = { status: 'approved' };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { technologies: { $in: [new RegExp(search, 'i')] } },
        { authorName: { $regex: search, $options: 'i' } }
      ];
    }

    const projects = await StudentProject.find(filter)
      .sort({ featured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await StudentProject.countDocuments(filter);

    res.json({
      success: true,
      projects,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get student projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch projects',
      error: error.message
    });
  }
});

// Get project categories
router.get('/meta/categories', async (req, res) => {
  try {
    const categories = await StudentProject.distinct('category', { status: 'approved' });
    const categoriesWithCounts = await Promise.all(
      categories.map(async (category) => {
        const count = await StudentProject.countDocuments({ category, status: 'approved' });
        return { name: category, count };
      })
    );

    res.json({
      success: true,
      categories: categoriesWithCounts
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
});

// Submit a new student project
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { title, description, category, technologies, github, liveDemo } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and category are required'
      });
    }

    const project = new StudentProject({
      title,
      description,
      category,
      technologies: technologies ? technologies.split(',').map(t => t.trim()) : [],
      github,
      liveDemo,
      author: req.user.id,
      authorName: req.user.name,
      authorAvatar: req.user.avatar || '👤'
    });

    if (req.file) {
      project.image = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
        mimetype: req.file.mimetype
      };
    }

    await project.save();

    res.status(201).json({
      success: true,
      message: 'Project submitted successfully! It will be reviewed before being published.',
      project
    });
  } catch (error) {
    console.error('Submit student project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit project',
      error: error.message
    });
  }
});

// Get single project
router.get('/:id', async (req, res) => {
  try {
    const project = await StudentProject.findById(req.params.id);

    if (!project || project.status !== 'approved') {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Increment views
    project.views += 1;
    await project.save();

    res.json({
      success: true,
      project
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch project',
      error: error.message
    });
  }
});

// Update project (author only)
router.put('/:id', auth, upload.single('image'), async (req, res) => {
  try {
    const project = await StudentProject.findOne({
      _id: req.params.id,
      author: req.user.id
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or unauthorized'
      });
    }

    const { title, description, category, technologies, github, liveDemo } = req.body;

    if (title) project.title = title;
    if (description) project.description = description;
    if (category) project.category = category;
    if (technologies) project.technologies = technologies.split(',').map(t => t.trim());
    if (github !== undefined) project.github = github;
    if (liveDemo !== undefined) project.liveDemo = liveDemo;

    if (req.file) {
      project.image = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
        mimetype: req.file.mimetype
      };
    }

    await project.save();

    res.json({
      success: true,
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update project',
      error: error.message
    });
  }
});

// Delete project (author only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await StudentProject.findOne({
      _id: req.params.id,
      author: req.user.id
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or unauthorized'
      });
    }

    await StudentProject.findByIdAndDelete(project._id);

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete project',
      error: error.message
    });
  }
});

// Like/Unlike project
router.post('/:id/like', auth, async (req, res) => {
  try {
    const project = await StudentProject.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // For simplicity, just increment likes (in real app, track user likes)
    project.likes += 1;
    await project.save();

    res.json({
      success: true,
      likes: project.likes
    });
  } catch (error) {
    console.error('Like project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to like project',
      error: error.message
    });
  }
});

module.exports = router;

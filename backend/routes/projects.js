const express = require('express');
const router = express.Router();
const multer = require('multer');
const { runFindQuery, runFindOneQuery, runInsertOneQuery, runUpdateOneQuery, runDeleteOneQuery, ObjectId } = require('../database');
const auth = require('../middleware/auth');
const path = require('path');
const fs = require('fs');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + '-' + file.originalname);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /\.(jpg|jpeg|png|gif|pdf|doc|docx|txt|js|html|css|json|md)$/i;
    if (allowedTypes.test(file.originalname)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'), false);
    }
  }
});
router.get('/download/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, '..', 'uploads', filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    res.download(filePath, (err) => {
      if (err) {
        console.error('Download error:', err);
        res.status(500).json({ error: 'Download failed' });
      }
    });
  } catch (err) {
    console.error('Download error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.get('/', async (req, res) => {
  try {
    const projects = await runFindQuery('projects', {});
    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.post('/', auth, upload.fields([
  { name: 'image', maxCount: 1 }, 
  { name: 'files', maxCount: 50 }
]), async (req, res) => {
  try {
    console.log('Creating project - Request body:', req.body);
    console.log('User ID from auth:', req.userId);
    const { name, description, type, hashtags } = req.body;
    if (!name || !type) {
      return res.status(400).json({ error: 'Missing required fields (name, type)' });
    }
    if (!req.userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    let hashtagsArray = [];
    if (hashtags) {
      try {
        if (typeof hashtags === 'string') {
          try {
            hashtagsArray = JSON.parse(hashtags);
          } catch {
            hashtagsArray = hashtags.split(',').map(h => h.trim());
          }
        } else if (Array.isArray(hashtags)) {
          hashtagsArray = hashtags;
        }
      } catch (err) {
        console.error('Error parsing hashtags:', err);
        hashtagsArray = [];
      }
    }
    const project = {
      name,
      description,
      type,
      hashtags: hashtagsArray,
      owner: req.userId,
      members: [req.userId],
      contributors: [req.userId],
      version: '0.1.0',
      files: [],
      checkedOutBy: null,
      isCheckedOut: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: "active"
    };
    if (req.files?.image?.[0]) {
      project.image = `/uploads/${req.files.image[0].filename}`;
    }
    if (req.files?.files) {
      req.files.files.forEach(f => {
        project.files.push({ 
          filename: `/uploads/${f.filename}`, 
          originalName: f.originalname, 
          size: f.size,
          uploadedAt: new Date()
        });
      });
    }
    const result = await runInsertOneQuery('projects', project);
    project._id = result.insertedId;
    res.json(project);
  } catch (err) {
    console.error('Project creation error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const project = await runFindOneQuery('projects', { 
      _id: req.params.id 
    });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.put('/:id', auth, upload.fields([
  { name: 'image', maxCount: 1 }, 
  { name: 'files', maxCount: 50 }
]), async (req, res) => {
  try {
    console.log('Updating project - Request body:', req.body);
    console.log('User ID from auth:', req.userId);
    const projectId = req.params.id;
    const existingProject = await runFindOneQuery('projects', { 
      _id: new ObjectId(projectId) 
    });
    if (!existingProject) {
      return res.status(404).json({ error: 'Project not found' });
    }
    const isOwner = existingProject.owner.toString() === req.userId;
    const isMember = existingProject.members.some(memberId => 
      memberId.toString() === req.userId
    );
    console.log('Permission check:', {
      projectOwner: existingProject.owner.toString(),
      currentUser: req.userId,
      isOwner,
      isMember,
      members: existingProject.members.map(m => m.toString())
    });
    const { name, description, tags, contributors, files } = req.body;
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (tags !== undefined) {
      updateData.hashtags = Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []);
    }
    if (contributors !== undefined) {
      updateData.contributors = Array.isArray(contributors) ? contributors : [];
    }
    if (files !== undefined) {
      updateData.files = Array.isArray(files) ? files : [];
    }
    if (req.files?.image?.[0]) {
      updateData.image = `/uploads/${req.files.image[0].filename}`;
    }
    if (req.files?.files) {
      const newFiles = req.files.files.map(f => ({
        filename: `/uploads/${f.filename}`,
        originalName: f.originalname,
        size: f.size,
        uploadedAt: new Date()
      }));
      updateData.files = [...(existingProject.files || []), ...newFiles];
    }
    updateData.updatedAt = new Date();
    const result = await runUpdateOneQuery('projects',
      { _id: new ObjectId(projectId) },
      updateData
    );
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    const updatedProject = await runFindOneQuery('projects', { 
      _id: new ObjectId(projectId) 
    });
    res.json(updatedProject);
  } catch (err) {
    console.error('Project update error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});
router.post('/:id/checkout', auth, async (req, res) => {
  try {
    const project = await runFindOneQuery('projects', { 
      _id: new ObjectId(req.params.id) 
    });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    if (project.checkedOut) {
      return res.status(400).json({ error: 'Project already checked out' });
    }
    const isMember = project.members.some(memberId => 
      memberId.toString() === req.userId
    );
    console.log('Checkout permission check:', {
      projectId: req.params.id,
      projectOwner: project.owner.toString(),
      currentUser: req.userId,
      isMember,
      members: project.members.map(m => m.toString()),
      checkedOut: project.checkedOut
    });
    const result = await runUpdateOneQuery('projects',
      { _id: new ObjectId(req.params.id) },
      { 
        checkedOut: true, 
        checkedOutBy: new ObjectId(req.userId) 
      }
    );
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    const updatedProject = await runFindOneQuery('projects', { 
      _id: new ObjectId(req.params.id) 
    });
    res.json({ success: true, project: updatedProject });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.post('/:id/checkin', auth, upload.array('files', 50), async (req, res) => {
  try {
    const project = await runFindOneQuery('projects', { 
      _id: new ObjectId(req.params.id) 
    });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    if (!project.checkedOut || project.checkedOutBy?.toString() !== req.userId) {
      return res.status(403).json({ error: 'Project not checked out by you' });
    }
    const { message, version } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Check-in message required' });
    }
    const filesMeta = (req.files || []).map(f => ({ 
      filename: `/uploads/${f.filename}`, 
      originalName: f.originalname, 
      size: f.size 
    }));
    const checkin = {
      project: new ObjectId(project._id),
      user: new ObjectId(req.userId),
      message,
      files: filesMeta,
      version: version || project.version,
      createdAt: new Date()
    };
    const checkinResult = await runInsertOneQuery('checkins', checkin);
    const updatedFiles = project.files.concat(filesMeta);
    const projectUpdates = {
      files: updatedFiles,
      checkedOut: false,
      checkedOutBy: null
    };
    if (version) {
      projectUpdates.version = version;
    }
    await runUpdateOneQuery('projects',
      { _id: new ObjectId(project._id) },
      projectUpdates
    );
    checkin._id = checkinResult.insertedId;
    res.json({ success: true, checkin });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.delete('/:id', auth, async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid project ID format' });
    }
    const project = await runFindOneQuery('projects', { 
      _id: new ObjectId(req.params.id) 
    });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    if (project.owner.toString() !== req.userId) {
      return res.status(403).json({ error: 'You can only delete your own projects' });
    }
    await runDeleteOneQuery('checkins', { 
      project: new ObjectId(req.params.id) 
    });
    await runDeleteOneQuery('posts', { 
      project: new ObjectId(req.params.id) 
    });
    if (project.files && project.files.length > 0) {
      project.files.forEach(file => {
        try {
          const filePath = path.join(__dirname, '..', file.filename);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (err) {
          console.error('Error deleting file:', err);
        }
      });
    }
    if (project.image) {
      try {
        const imagePath = path.join(__dirname, '..', project.image);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      } catch (err) {
        console.error('Error deleting image:', err);
      }
    }
    const result = await runDeleteOneQuery('projects', { 
      _id: new ObjectId(req.params.id) 
    });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (err) {
    console.error('Project deletion error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.post('/reset-checkouts', auth, async (req, res) => {
  try {
    const result = await runUpdateOneQuery('projects',
{ checkedOut: true },
      { 
        checkedOut: false, 
        checkedOutBy: null 
      },
{ multi: true }
    );
    const { MongoClient } = require('mongodb');
    const uri = process.env.MONGO_URI;
    const client = new MongoClient(uri);
    await client.connect();
    const db = client.db();
    const collection = db.collection('projects');
    const updateResult = await collection.updateMany(
      { checkedOut: true },
      { 
        $set: {
          checkedOut: false,
          checkedOutBy: null
        }
      }
    );
    await client.close();
    res.json({ 
      success: true, 
      message: `Reset ${updateResult.modifiedCount} projects`,
      modifiedCount: updateResult.modifiedCount
    });
  } catch (err) {
    console.error('Error resetting checkouts:', err);
    res.status(500).json({ error: 'Server error' });
  }
});
module.exports = router;
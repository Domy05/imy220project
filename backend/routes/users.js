const express = require('express');
const router = express.Router();
const multer = require('multer');
const { runFindQuery, runFindOneQuery, runUpdateOneQuery, runDeleteOneQuery, ObjectId } = require('../database');
const auth = require('../middleware/auth');
const path = require('path');
const fs = require('fs');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', 'profiles');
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
limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});
router.get('/', async (req, res) => {
  try {
    const users = await runFindQuery('users', {});
    // Remove passwords from response
    const safeUsers = users.map(user => {
      const { password, ...safeUser } = user;
      return safeUser;
    });
    res.json(safeUsers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get current authenticated user's profile
router.get('/profile', auth, async (req, res) => {
  try {
    const { ObjectId } = require('../database');
    let userId = req.userId;
    if (typeof userId === 'string' && ObjectId.isValid(userId)) {
      userId = new ObjectId(userId);
    }
    const user = await runFindOneQuery('users', { _id: userId });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Update current authenticated user's profile
router.put('/profile', auth, upload.single('profilePicture'), async (req, res) => {
  try {
    console.log('Backend PUT /users/profile - User ID from token:', req.userId);
    console.log('Backend PUT /users/profile - Body:', req.body);
    console.log('Backend PUT /users/profile - File:', req.file);
    
    const updates = { ...req.body };
    delete updates.password;

    // Convert friends array to ObjectId if present
    const { ObjectId } = require('../database');
    if (updates.friends && Array.isArray(updates.friends)) {
      updates.friends = updates.friends.map(id => ObjectId.isValid(id) ? new ObjectId(id) : id);
    }

    if (req.file) {
      console.log('Profile picture uploaded:', req.file.filename);
      updates.profilePicture = `/uploads/profiles/${req.file.filename}`;
    }

    console.log('Updates to apply:', updates);
    let userId = req.userId;
    if (typeof userId === 'string' && ObjectId.isValid(userId)) {
      userId = new ObjectId(userId);
    }
    const result = await runUpdateOneQuery('users', 
      { _id: userId }, 
      updates
    );

    console.log('Update result:', result);
    if (result.modifiedCount === 0 && result.matchedCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updatedUser = await runFindOneQuery('users', { _id: userId });
    delete updatedUser.password;
    console.log('Updated user:', updatedUser);
    res.json(updatedUser);
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }
    const user = await runFindOneQuery('users', { _id: new ObjectId(id) });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    // Remove password from response
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (err) {
    console.error('User fetch error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});
router.put('/:id', auth, upload.single('profilePicture'), async (req, res) => {
  try {
    console.log('Backend PUT /users/:id - User ID:', req.params.id);
    console.log('Backend PUT /users/:id - Body:', req.body);
    console.log('Backend PUT /users/:id - File:', req.file);
    if (req.userId != req.params.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const updates = req.body;
delete updates.password;
    if (req.file) {
      console.log('Profile picture uploaded:', req.file.filename);
      updates.profilePicture = `/uploads/profiles/${req.file.filename}`;
    }
    console.log('Updates to apply:', updates);
    const result = await runUpdateOneQuery('users', 
      { _id: new ObjectId(req.params.id) }, 
      updates
    );
    console.log('Update result:', result);
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const updatedUser = await runFindOneQuery('users', { 
      _id: new ObjectId(req.params.id) 
    });
    delete updatedUser.password;
    console.log('Updated user:', updatedUser);
    res.json(updatedUser);
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});
router.get('/:id/projects', async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }
    const userId = new ObjectId(req.params.id);
    const projects = await runFindQuery('projects', {
      $or: [
        { owner: userId },
        { members: userId }
      ]
    });
    res.json(projects || []);
  } catch (err) {
    console.error('Get user projects error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});
router.post('/:userId/friends', auth, async (req, res) => {
  try {
    const { friendId } = req.body;
    const userId = req.params.userId;
    if (userId === friendId) {
      return res.status(400).json({ error: 'Cannot add yourself as friend' });
    }
    if (!ObjectId.isValid(userId) || !ObjectId.isValid(friendId)) {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }
    const friendUser = await runFindOneQuery('users', { 
      _id: new ObjectId(friendId) 
    });
    if (!friendUser) {
      return res.status(404).json({ error: 'Friend user not found' });
    }
    const user = await runFindOneQuery('users', { 
      _id: new ObjectId(userId) 
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const currentFriends = user.friends || [];
    if (currentFriends.some(id => id.toString() === friendId)) {
      return res.status(400).json({ error: 'Already friends with this user' });
    }
    const updatedFriends = [...currentFriends, new ObjectId(friendId)];
    await runUpdateOneQuery('users', 
      { _id: new ObjectId(userId) }, 
      { friends: updatedFriends }
    );
    res.json({ success: true, message: 'Friend added successfully' });
  } catch (err) {
    console.error('Add friend error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});
router.delete('/:userId/friends/:friendId', auth, async (req, res) => {
  try {
    const { userId, friendId } = req.params;
    if (!ObjectId.isValid(userId) || !ObjectId.isValid(friendId)) {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }
    const user = await runFindOneQuery('users', { 
      _id: new ObjectId(userId) 
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const currentFriends = user.friends || [];
    const updatedFriends = currentFriends.filter(id => id.toString() !== friendId);
    await runUpdateOneQuery('users', 
      { _id: new ObjectId(userId) }, 
      { friends: updatedFriends }
    );
    res.json({ success: true, message: 'Friend removed successfully' });
  } catch (err) {
    console.error('Remove friend error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.userId != req.params.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const result = await runDeleteOneQuery('users', { 
      _id: new ObjectId(req.params.id) 
    });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
module.exports = router;
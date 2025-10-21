const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { runFindOneQuery, runInsertOneQuery } = require('../database');
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, name, bio } = req.body;
    
    if (!username || !email || !password || !name) {
      return res.status(400).json({ error: 'Missing required fields: username, email, password, and name are required' });
    }

    // Check if user exists by email
    const existingUserByEmail = await runFindOneQuery('users', { email });
    if (existingUserByEmail) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Check if user exists by username
    const existingUserByUsername = await runFindOneQuery('users', { username });
    if (existingUserByUsername) {
      return res.status(400).json({ error: 'User with this username already exists' });
    }

    const newUser = {
      username,
      email,
      password, // In production, you'd hash this
      name,
      bio: bio || '',
      profilePicture: '',
      friends: [],
      following: [],
      followers: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await runInsertOneQuery('users', newUser);
    const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';
    const token = jwt.sign({ id: result.insertedId }, JWT_SECRET, { expiresIn: '7d' });
    
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
    res.json({ 
      success: true,
      user: { _id: result.insertedId, username, email, name, bio: newUser.bio },
      token 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await runFindOneQuery('users', { email });
    if (!user || user.password !== password) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
    res.json({ 
      success: true,
      user: { _id: user._id, username: user.username, email: user.email, name: user.name, bio: user.bio },
      token 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true });
});
module.exports = router;
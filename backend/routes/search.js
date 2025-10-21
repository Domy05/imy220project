const express = require('express');
const router = express.Router();
const { runFindQuery } = require('../database');
router.get('/', async (req, res) => {
  try {
    const q = req.query.q || '';
    const regex = new RegExp(q, 'i');
    const users = await runFindQuery('users', { 
      $or: [
        { username: regex }, 
        { name: regex }, 
        { email: regex }
      ] 
    }, { 
      projection: { password: 0 }, 
      limit: 10 
    });
    const projects = await runFindQuery('projects', { 
      $or: [
        { name: regex }, 
        { description: regex }, 
        { hashtags: regex }
      ] 
    }, { 
      limit: 10 
    });
    const checkins = await runFindQuery('checkins', { 
      message: regex 
    }, { 
      limit: 10 
    });
    res.json({ users, projects, checkins });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
module.exports = router;
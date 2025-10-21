const express = require('express');
const router = express.Router();
const { runFindQuery, runInsertOneQuery, runUpdateOneQuery, runDeleteOneQuery, runFindOneQuery, ObjectId } = require('../database');
const auth = require('../middleware/auth');

// Get all posts
router.get('/', async (req, res) => {
  try {
    const posts = await runFindQuery('posts', {});
    
    const postsWithUsers = await Promise.all(posts.map(async (post) => {
      try {
        const user = await runFindOneQuery('users', { _id: post.user });
        if (user) {
          const { password, ...safeUser } = user;
          return { ...post, user: safeUser };
        }
        return { ...post, user: { name: 'Unknown User', username: 'unknown' } };
      } catch (err) {
        return { ...post, user: { name: 'Unknown User', username: 'unknown' } };
      }
    }));
    
    res.json(postsWithUsers);
  } catch (err) {
    console.error('Error fetching posts:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/project/:projectId', async (req, res) => {
  try {
    const posts = await runFindQuery('posts', {
      project: req.params.projectId
    });
    
    const postsWithUsers = await Promise.all(posts.map(async (post) => {
      try {
        const user = await runFindOneQuery('users', { _id: post.user });
        if (user) {
          const { password, ...safeUser } = user;
          return { ...post, user: safeUser };
        }
        return { ...post, user: { name: 'Unknown User', username: 'unknown' } };
      } catch (err) {
        return { ...post, user: { name: 'Unknown User', username: 'unknown' } };
      }
    }));
    
    res.json(postsWithUsers);
  } catch (err) {
    console.error('Error fetching project posts:', err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.post('/', auth, async (req, res) => {
  try {
    const { projectId, message, type = 'post' } = req.body;
    
    if (!projectId || !message) {
      return res.status(400).json({ error: 'Project ID and message are required' });
    }

    const project = await runFindOneQuery('projects', { _id: projectId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const newPost = {
      project: projectId,
      user: req.userId,
      message: message.trim(),
      type,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await runInsertOneQuery('posts', newPost);
    const createdPost = await runFindOneQuery('posts', { _id: result.insertedId });
    const user = await runFindOneQuery('users', { _id: req.userId });
    
    if (user) {
      const { password, ...safeUser } = user;
      res.status(201).json({ 
        ...createdPost, 
        user: safeUser
      });
    } else {
      res.status(201).json({ 
        ...createdPost, 
        user: { name: 'Unknown User', username: 'unknown' }
      });
    }
  } catch (err) {
    console.error('Error creating post:', err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.delete('/:id', auth, async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid post ID format' });
    }
    const post = await runFindOneQuery('posts', { _id: new ObjectId(req.params.id) });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    if (post.user.toString() !== req.userId) {
      return res.status(403).json({ error: 'You can only delete your own posts' });
    }
    await runDeleteOneQuery('posts', { _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting post:', err);
    res.status(500).json({ error: 'Server error' });
  }
});
module.exports = router;
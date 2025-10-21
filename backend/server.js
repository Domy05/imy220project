require('dotenv').config();         //loads the env file
const express = require('express');         //for webserver handling and http req/res
const cors = require('cors');       
const cookieParser = require('cookie-parser');
const path = require('path');


// Use MongoDB
const { initializeConnection } = require('./database');


//importing all api route modules here. to attach to the express app
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const projectRoutes = require('./routes/projects');
const checkinRoutes = require('./routes/checkins');
const postsRoutes = require('./routes/posts');
const searchRoutes = require('./routes/search');

const app = express();      //creates express app instance

app.use(cors({ origin: true, credentials: true })); //allow all origins in dev
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));   //serve files in uploads statically

//app is using the routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/checkins', checkinRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/search', searchRoutes);

app.post('/api/signup', (req, res) => {
    res.redirect(307, '/api/auth/register');
});

app.post('/api/signin', (req, res) => {
    res.redirect(307, '/api/auth/login');
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => res.send({ ok: true, time: new Date() }));

app.get('/api', (req, res) => {
    res.json({ 
        message: 'IMY220 Backend API Server', 
        endpoints: {
            health: '/api/health',
            auth: '/api/auth',
            users: '/api/users',
            projects: '/api/projects',
            checkins: '/api/checkins',
            posts: '/api/posts',
            search: '/api/search'
        }
    });
});

// Catch-all handler: send back React's index.html file for any non-API routes
// app.get('*', (req, res) => {
//     res.sendFile(path.join(__dirname, 'public', 'index.html'));
// });

const PORT = process.env.PORT || 3001;


// Connect to MongoDB before starting the server
initializeConnection().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`Health check: http://localhost:${PORT}/api/health`);
        console.log(`Frontend: http://localhost:${PORT}`);
        console.log('Connected to MongoDB');
    });
}).catch((err) => {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
});
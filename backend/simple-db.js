// Simple in-memory database for quick development
class SimpleDB {
    constructor() {
        this.data = {
            users: [
                {
                    _id: "user1",
                    username: 'alice',
                    name: 'Alice Student',
                    email: 'alice@test.com',
                    password: 'password1',
                    bio: 'Computer Science student passionate about web development',
                    profilePicture: '',
                    friends: ["user2", "user3"],
                    following: [],
                    followers: [],
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                {
                    _id: "user2",
                    username: 'bob',
                    name: 'Bob Developer',
                    email: 'bob@test.com',
                    password: 'password2',
                    bio: 'Full-stack developer with 3 years experience',
                    profilePicture: '',
                    friends: ["user1"],
                    following: [],
                    followers: [],
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                {
                    _id: "user3",
                    username: 'charlie',
                    name: 'Charlie Designer',
                    email: 'charlie@test.com',
                    password: 'password3',
                    bio: 'UI/UX designer who loves clean interfaces',
                    profilePicture: '',
                    friends: ["user1", "user4"],
                    following: [],
                    followers: [],
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                {
                    _id: "user4",
                    username: 'testuser',
                    name: 'Test User',
                    email: 'test@test.com',
                    password: 'test1234',
                    bio: 'Test account for development and marking',
                    profilePicture: '',
                    friends: ["user3"],
                    following: [],
                    followers: [],
                    createdAt: new Date(),
                    updatedAt: new Date()
                }
            ],
            projects: [
                {
                    _id: "project1",
                    name: 'Memento - Social Media Platform',
                    description: 'A social media platform for sharing and discovering creative projects',
                    image: '',
                    type: 'web',
                    hashtags: ['javascript', 'react', 'mongodb', 'social'],
                    owner: "user1",
                    members: ["user1", "user2"],
                    contributors: ["user1", "user2"],
                    version: '1.0.0',
                    files: [],
                    checkedOutBy: null,
                    isCheckedOut: false,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    status: "active"
                },
                {
                    _id: "project2",
                    name: 'Weather Dashboard',
                    description: 'A responsive weather application with location-based forecasts',
                    image: '',
                    type: 'mobile',
                    hashtags: ['javascript', 'weather', 'api', 'responsive'],
                    owner: "user2",
                    members: ["user2", "user3"],
                    contributors: ["user2", "user3"],
                    version: '1.2.0',
                    files: [],
                    checkedOutBy: null,
                    isCheckedOut: false,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    status: "active"
                },
                {
                    _id: "project3",
                    name: 'Portfolio Website',
                    description: 'Personal portfolio showcasing design work and projects',
                    image: '',
                    type: 'web',
                    hashtags: ['portfolio', 'design', 'css', 'html'],
                    owner: "user3",
                    members: ["user3"],
                    contributors: ["user3"],
                    version: '2.0.0',
                    files: [],
                    checkedOutBy: null,
                    isCheckedOut: false,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    status: "active"
                },
                {
                    _id: "project4",
                    name: 'Task Manager',
                    description: 'Simple task management app with drag and drop functionality',
                    image: '',
                    type: 'web',
                    hashtags: ['productivity', 'javascript', 'draganddrop'],
                    owner: "user4",
                    members: ["user4", "user1"],
                    contributors: ["user4", "user1"],
                    version: '1.0.0',
                    files: [],
                    checkedOutBy: null,
                    isCheckedOut: false,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    status: "active"
                }
            ],
            checkins: [
                {
                    _id: "checkin1",
                    project: "project1",
                    projectId: "project1",
                    user: "user1",
                    userId: "user1",
                    message: 'Initial project setup and authentication system',
                    type: "checkin",
                    files: [],
                    version: '1.0.0',
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                {
                    _id: "checkin2",
                    project: "project1",
                    projectId: "project1",
                    user: "user2",
                    userId: "user2",
                    message: 'Added user profile management and friend system',
                    type: "checkin",
                    files: [],
                    version: '1.0.0',
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                {
                    _id: "checkin3",
                    project: "project2",
                    projectId: "project2",
                    user: "user2",
                    userId: "user2",
                    message: 'Weather API integration and basic UI components',
                    type: "checkin",
                    files: [],
                    version: '1.0.0',
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                {
                    _id: "checkin4",
                    project: "project3",
                    projectId: "project3",
                    user: "user3",
                    userId: "user3",
                    message: 'Portfolio design and responsive layout complete',
                    type: "checkin",
                    files: [],
                    version: '2.0.0',
                    createdAt: new Date(),
                    updatedAt: new Date()
                }
            ],
            posts: [
                {
                    _id: "post1",
                    project: "project1",
                    user: "user1",
                    message: 'Just added the user authentication system! Now users can securely log in and manage their profiles.',
                    type: 'post',
                    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
                    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
                },
                {
                    _id: "post2",
                    project: "project2",
                    user: "user2",
                    message: 'Working on the restaurant data integration. Making good progress on the API endpoints.',
                    type: 'update',
                    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
                    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000)
                },
                {
                    _id: "post3",
                    project: "project1",
                    user: "user3",
                    message: 'Love the new UI design! The color scheme really works well. Can\'t wait to see it live.',
                    type: 'post',
                    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
                    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000)
                },
                {
                    _id: "post4",
                    project: "project3",
                    user: "user4",
                    message: 'Just deployed the latest version to staging. Everything looks good for tomorrow\'s demo!',
                    type: 'update',
                    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
                    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000)
                }
            ]
        };
    }

    collection(name) {
        if (!this.data[name]) {
            this.data[name] = [];
        }

        return {
            find: (query = {}) => {
                const items = this.data[name];
                if (Object.keys(query).length === 0) {
                    return { toArray: () => Promise.resolve([...items]) };
                }
                
                const filtered = items.filter(item => {
                    return Object.keys(query).every(key => {
                        return item[key] === query[key];
                    });
                });
                return { toArray: () => Promise.resolve(filtered) };
            },

            findOne: (query) => {
                const items = this.data[name];
                return Promise.resolve(items.find(item => {
                    return Object.keys(query).every(key => {
                        return item[key] === query[key];
                    });
                }));
            },

            insertOne: (doc) => {
                const id = doc._id || Date.now().toString();
                const newDoc = { ...doc, _id: id, createdAt: new Date(), updatedAt: new Date() };
                this.data[name].push(newDoc);
                return Promise.resolve({ insertedId: id, acknowledged: true });
            },

            insertMany: (docs) => {
                const newDocs = docs.map(doc => ({
                    ...doc,
                    _id: doc._id || Date.now().toString() + Math.random(),
                    createdAt: new Date(),
                    updatedAt: new Date()
                }));
                this.data[name].push(...newDocs);
                return Promise.resolve({ insertedIds: newDocs.map(d => d._id), acknowledged: true });
            },

            updateOne: (query, update) => {
                const items = this.data[name];
                const index = items.findIndex(item => {
                    return Object.keys(query).every(key => {
                        return item[key] === query[key];
                    });
                });
                
                if (index !== -1) {
                    if (update.$set) {
                        Object.assign(items[index], update.$set);
                    }
                    items[index].updatedAt = new Date();
                    return Promise.resolve({ modifiedCount: 1, acknowledged: true });
                }
                return Promise.resolve({ modifiedCount: 0, acknowledged: true });
            },

            deleteOne: (query) => {
                const items = this.data[name];
                const index = items.findIndex(item => {
                    return Object.keys(query).every(key => {
                        return item[key] === query[key];
                    });
                });
                
                if (index !== -1) {
                    items.splice(index, 1);
                    return Promise.resolve({ deletedCount: 1, acknowledged: true });
                }
                return Promise.resolve({ deletedCount: 0, acknowledged: true });
            }
        };
    }
}

// Export a singleton instance
const db = new SimpleDB();
module.exports = db;
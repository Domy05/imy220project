// Simple file-based database for local development without MongoDB
const fs = require('fs').promises;
const path = require('path');
const DB_DIR = path.join(__dirname, 'local-db');

// Ensure database directory exists
async function ensureDbDir() {
    try {
        await fs.mkdir(DB_DIR, { recursive: true });
    } catch (err) {
        // Directory already exists
    }
}

class LocalDatabase {
    constructor() {
        this.collections = {};
        this.init();
    }

    async init() {
        await ensureDbDir();
        // Initialize with sample data
        await this.initializeData();
    }

    async initializeData() {
        // Create sample users
        const users = [
            {
                _id: "user1",
                name: "John Doe",
                username: "johndoe",
                email: "john@example.com",
                password: "$2b$10$rQj5Q5Q5Q5Q5Q5Q5Q5Q5QuKYX8z8z8z8z8z8z8z8z8z8z8z8z8z8",
                bio: "Full-stack developer passionate about web technologies",
                profilePicture: "https://example.com/profile1.jpg",
                friends: [],
                following: [],
                followers: [],
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                _id: "user2",
                name: "Jane Smith",
                username: "janesmith",
                email: "jane@example.com",
                password: "$2b$10$rQj5Q5Q5Q5Q5Q5Q5Q5Q5QuKYX8z8z8z8z8z8z8z8z8z8z8z8z8z8",
                bio: "UI/UX designer and React enthusiast",
                profilePicture: "https://example.com/profile2.jpg",
                friends: [],
                following: [],
                followers: [],
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];

        // Create sample projects
        const projects = [
            {
                _id: "project1",
                name: "IMY220 Social Platform",
                description: "A social platform for developers to collaborate on projects",
                owner: "user1",
                members: ["user1", "user2"],
                contributors: ["user1", "user2"],
                hashtags: ["react", "nodejs", "mongodb", "social"],
                files: [],
                checkedOutBy: null,
                isCheckedOut: false,
                createdAt: new Date(),
                updatedAt: new Date(),
                status: "active"
            },
            {
                _id: "project2",
                name: "Mobile Task Manager",
                description: "A mobile-first task management application",
                owner: "user2",
                members: ["user2", "user1"],
                contributors: ["user2", "user1"],
                hashtags: ["mobile", "reactnative", "tasks", "productivity"],
                files: [],
                checkedOutBy: null,
                isCheckedOut: false,
                createdAt: new Date(),
                updatedAt: new Date(),
                status: "active"
            }
        ];

        await this.writeCollection('users', users);
        await this.writeCollection('projects', projects);
        await this.writeCollection('checkins', []);
        await this.writeCollection('posts', []);
    }

    async readCollection(name) {
        try {
            const data = await fs.readFile(path.join(DB_DIR, `${name}.json`), 'utf8');
            return JSON.parse(data);
        } catch (err) {
            return [];
        }
    }

    async writeCollection(name, data) {
        await fs.writeFile(path.join(DB_DIR, `${name}.json`), JSON.stringify(data, null, 2));
    }

    // MongoDB-like interface
    collection(name) {
        return {
            find: async (query = {}) => {
                const data = await this.readCollection(name);
                if (Object.keys(query).length === 0) {
                    return { toArray: () => data };
                }
                
                const filtered = data.filter(item => {
                    return Object.keys(query).every(key => {
                        if (key === '_id') return item._id === query[key];
                        return item[key] === query[key];
                    });
                });
                return { toArray: () => filtered };
            },

            findOne: async (query) => {
                const data = await this.readCollection(name);
                return data.find(item => {
                    return Object.keys(query).every(key => {
                        if (key === '_id') return item._id === query[key];
                        return item[key] === query[key];
                    });
                });
            },

            insertOne: async (doc) => {
                const data = await this.readCollection(name);
                const id = doc._id || Date.now().toString();
                const newDoc = { ...doc, _id: id };
                data.push(newDoc);
                await this.writeCollection(name, data);
                return { insertedId: id, acknowledged: true };
            },

            insertMany: async (docs) => {
                const data = await this.readCollection(name);
                const newDocs = docs.map(doc => ({
                    ...doc,
                    _id: doc._id || Date.now().toString() + Math.random()
                }));
                data.push(...newDocs);
                await this.writeCollection(name, data);
                return { insertedIds: newDocs.map(d => d._id), acknowledged: true };
            },

            updateOne: async (query, update) => {
                const data = await this.readCollection(name);
                const index = data.findIndex(item => {
                    return Object.keys(query).every(key => {
                        if (key === '_id') return item._id === query[key];
                        return item[key] === query[key];
                    });
                });
                
                if (index !== -1) {
                    if (update.$set) {
                        Object.assign(data[index], update.$set);
                    }
                    data[index].updatedAt = new Date();
                    await this.writeCollection(name, data);
                    return { modifiedCount: 1, acknowledged: true };
                }
                return { modifiedCount: 0, acknowledged: true };
            },

            deleteOne: async (query) => {
                const data = await this.readCollection(name);
                const index = data.findIndex(item => {
                    return Object.keys(query).every(key => {
                        if (key === '_id') return item._id === query[key];
                        return item[key] === query[key];
                    });
                });
                
                if (index !== -1) {
                    data.splice(index, 1);
                    await this.writeCollection(name, data);
                    return { deletedCount: 1, acknowledged: true };
                }
                return { deletedCount: 0, acknowledged: true };
            }
        };
    }

    async close() {
        // No cleanup needed for file-based storage
    }
}

module.exports = LocalDatabase;
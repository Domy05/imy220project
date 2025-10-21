
db = db.getSiblingDB('imy220_project');

db.users.insertMany([
  {
    _id: ObjectId(),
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
    _id: ObjectId(),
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
]);

const users = db.users.find().toArray();
const user1Id = users[0]._id;
const user2Id = users[1]._id;

const projectInsertResult = db.projects.insertMany([
  {
    _id: ObjectId(),
    name: "IMY220 Social Platform",
    description: "A social platform for developers to collaborate on projects",
    owner: user1Id,
    members: [user1Id, user2Id],
    contributors: [user1Id, user2Id],
    hashtags: ["#react", "#nodejs", "#mongodb", "#social"],
    files: [],
    checkedOutBy: null,
    isCheckedOut: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    status: "active"
  },
  {
    _id: ObjectId(),
    name: "Mobile Task Manager",
    description: "A mobile-first task management application",
    owner: user2Id,
    members: [user2Id, user1Id],
    contributors: [user2Id, user1Id],
    hashtags: ["#mobile", "#reactnative", "#tasks", "#productivity"],
    files: [],
    checkedOutBy: null,
    isCheckedOut: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    status: "active"
  }
]);

const projects = db.projects.find().toArray();
const project1Id = projects[0]._id;
const project2Id = projects[1]._id;

db.checkins.insertMany([
  {
    _id: ObjectId(),
    project: project1Id,
    projectId: project1Id,
    user: user1Id,
    userId: user1Id,
    message: "Initial project setup and basic structure",
    type: "checkin",
    files: ["README.md", "package.json"],
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 86400000)
  },
  {
    _id: ObjectId(),
    project: project1Id,
    projectId: project1Id,
    user: user2Id,
    userId: user2Id,
    message: "Added user authentication and login functionality",
    type: "checkin",
    files: ["auth.js", "login.jsx"],
    createdAt: new Date(Date.now() - 43200000),
    updatedAt: new Date(Date.now() - 43200000)
  },
  {
    _id: ObjectId(),
    project: project2Id,
    projectId: project2Id,
    user: user2Id,
    userId: user2Id,
    message: "Implemented task creation and management features",
    type: "checkin",
    files: ["TaskManager.jsx", "tasks.css"],
    createdAt: new Date(Date.now() - 21600000),
    updatedAt: new Date(Date.now() - 21600000)
  }
]);

db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });
db.projects.createIndex({ owner: 1 });
db.projects.createIndex({ members: 1 });
db.checkins.createIndex({ project: 1 });
db.checkins.createIndex({ user: 1 });
db.checkins.createIndex({ createdAt: -1 });
print("Database initialized successfully with:");
print("- 2 users: john@example.com and jane@example.com (password: password123)");
print("- 2 projects: IMY220 Social Platform and Mobile Task Manager");
print("- 3 check-ins distributed across the projects");
print("- All necessary indexes created");
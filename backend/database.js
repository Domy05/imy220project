// MongoDB database wrapper
const { MongoClient, ObjectId } = require('mongodb');
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'imy220_project';
let client;
let db;

async function initializeConnection() {
    if (!client) {
        client = new MongoClient(MONGO_URL, { useUnifiedTopology: true });
        await client.connect();
        db = client.db(DB_NAME);
        console.log('Connected to MongoDB:', MONGO_URL, 'DB:', DB_NAME);
    }
}

function getCollection(collection) {
    if (!db) throw new Error('MongoDB not initialized!');
    return db.collection(collection);
}

async function runFindQuery(collection, query = {}, options = {}) {
    return await getCollection(collection).find(query, options).toArray();
}

async function runInsertOneQuery(collection, document) {
    return await getCollection(collection).insertOne(document);
}

async function runUpdateOneQuery(collection, filter, update) {
    return await getCollection(collection).updateOne(filter, { $set: update });
}

async function runDeleteOneQuery(collection, filter) {
    return await getCollection(collection).deleteOne(filter);
}

async function runFindOneQuery(collection, query) {
    return await getCollection(collection).findOne(query);
}

module.exports = {
    runFindQuery,
    runInsertOneQuery,
    runUpdateOneQuery,
    runDeleteOneQuery,
    runFindOneQuery,
    initializeConnection,
    client,
    dbName: DB_NAME,
    ObjectId
};
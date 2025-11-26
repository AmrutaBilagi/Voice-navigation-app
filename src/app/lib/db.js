import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL);
const dbName = "voiceNavigation";

let db;
export default db = client.db(dbName);

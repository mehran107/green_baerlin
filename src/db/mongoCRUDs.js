import { MongoClient, ObjectId } from "mongodb";

// Replace db_user, db_pass, db_name, db_collection
const db_user = 'myapp_user';
const db_pass = '7eOIDYQRt';
const db_name = 'myapp';

const db_usercollection = 'users';
const db_loc_collection = 'locations';
const dbHostname = "mongodb1.f4.htw-berlin.de";
const dbPort = 27017;
const uri = `mongodb://${db_user}:${db_pass}@${dbHostname}:${dbPort}/${db_name}`;

const client = new MongoClient(uri);

let connected = false;

async function getDb() {
  if (!connected) {
    await client.connect();
    connected = true;
    console.log("MongoDB connected");
  }
  return client.db(db_name);
}

export const findOneUser = async function(uNameIn, passwdIn) {
  console.log("DB: " + uNameIn + "," + passwdIn);

  const db = await getDb();
  const users = db.collection(db_usercollection);

  const doc = await users.findOne({ username: uNameIn, password: passwdIn });
  if (doc) {
    delete doc.password;  // Passwort löschen
  }
  return doc;
};

export const findAllUsers = async function() {
  const db = await getDb();
  const users = db.collection(db_usercollection);

  const query = {};
  const cursor = users.find(query);

  if ((await users.countDocuments(query)) === 0) {
    console.log("No documents found!");
    return null;
  }

  const docs = [];
  for await (const doc of cursor) {
    delete doc.password;
    docs.push(doc);
  }
  return docs;
};

export async function findAllLocations() {
  const db = await getDb();
  return db.collection(db_loc_collection).find().toArray();
}

export async function findLocationById(id) {
  if (!ObjectId.isValid(id)) return null;

  const db = await getDb();
  return db.collection(db_loc_collection).findOne({ _id: new ObjectId(id) });
}

export async function createLocation(location) {
  const db = await getDb();
  const result = await db.collection(db_loc_collection).insertOne(location);
  return result.insertedId;
}

export async function updateLocation(id, location) {
  if (!ObjectId.isValid(id)) return 0;

  const db = await getDb();
  const result = await db.collection(db_loc_collection).updateOne(
    { _id: new ObjectId(id) },
    { $set: location }
  );
  return result.modifiedCount;
}

export async function deleteLocation(id) {
  if (!ObjectId.isValid(id)) return 0;

  const db = await getDb();
  const result = await db.collection(db_loc_collection).deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount;
}

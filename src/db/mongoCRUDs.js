import { MongoClient,ObjectId } from "mongodb";

// Replace db_user, db_pass, db_name, db_collection
const db_user = 'myapp_johannes';
const db_pass = 'gitTjGIWi';
const db_name = 'myapp';

const db_usercollection = 'users';
const db_loc_collection = 'locations'
const dbHostname = "mongodb1.f4.htw-berlin.de"
const dbPort = 27017
const uri = `mongodb://${db_user}:${db_pass}@${dbHostname}:${dbPort}/${db_name}`;

export const findOneUser  = async function(uNameIn, passwdIn) {
  const client = new MongoClient(uri);
  console.log ("DB: " + uNameIn + "," + passwdIn);
  try {
    await client.connect();
    const database = client.db(db_name);
    const users = database.collection(db_usercollection);
    const query = {username: uNameIn, password: passwdIn};
    const doc = await users.findOne(query);
    if (doc) {
      delete doc.password;  // Passwort löschen
      // doc.name und doc.role bleiben erhalten und werden mitgeschickt
    }
    return doc;
  } finally {
    await client.close();
  }
};


export const findAllUsers  = async function() {
  const client = new MongoClient(uri);
  try {  
    await client.connect();
    const database = client.db(db_name);
    const users = database.collection(db_usercollection);
    const query = {};
    const cursor = users.find(query);
    // Print a message if no documents were found
    if ((await users.countDocuments(query)) === 0) {
      console.log("No documents found!");
      return null;
    }
    let docs = new Array();
    for await (const doc of cursor) {
      delete doc.password;
      docs.push(doc);
    }
    return docs;
  } finally {
    // Ensures that the client will close when finished and on error
    await client.close();
  }
};

/* LOCATIONS
*/

export async function findAllLocations() {
  const client = new MongoClient(uri);
  try{
    await client.connect();
    const db = client.db(db_name);
    return db.collection(db_loc_collection).find().toArray();
  }finally {
    // Ensures that the client will close when finished and on error
    await client.close();
  }
}

export async function findLocationById(id) {
  if (!ObjectId.isValid(id)) return null;
  const client = new MongoClient(uri);
  try{
    await client.connect();
    const db = client.db(db_name);  
    return db
    .collection(db_loc_collection)
    .findOne({ _id: new ObjectId(id) });
  }finally {
    // Ensures that the client will close when finished and on error
    await client.close();
  }
}

export async function createLocation(location) {
  const client = new MongoClient(uri);
  try{  
    await client.connect();
    const db = client.db(db_name);  
    const result = await db
    .collection(db_loc_collection)
    .insertOne(location);
  return result.insertedId;
  }finally {
    // Ensures that the client will close when finished and on error
    await client.close();
  }
}

export async function updateLocation(id, location) {
  if (!ObjectId.isValid(id)) return 0;
  const client = new MongoClient(uri);
  try{  
    await client.connect();
    const db = client.db(db_name);
    const result = await db
    .collection(db_loc_collection)
    .updateOne(
      { _id: new ObjectId(id) },
      { $set: location }
    );
  return result.modifiedCount;
  }finally {
    // Ensures that the client will close when finished and on error
    await client.close();
  }
}

export async function deleteLocation(id) {
  if (!ObjectId.isValid(id)) return 0;
  const client = new MongoClient(uri);
  try{  
    await client.connect();
    const db = client.db(db_name);
    const result = await db
    .collection(db_loc_collection)
    .deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount;
  }finally {
    // Ensures that the client will close when finished and on error
    await client.close();
  }
}

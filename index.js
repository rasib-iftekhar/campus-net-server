import express from "express";

const app = express();
const port = 8000;

import "dotenv/config";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

const mongoClient = await connectToMongoDB();

const db = mongoClient.db("campus-net");




app.get("/", (req, res) => {
  res.send("Hello World!");
}); 

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

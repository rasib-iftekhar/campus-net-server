import "dotenv/config";
import express from "express";
import { MongoClient } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { fromNodeHeaders } from "better-auth/node";
import { validateNewEvent } from "./events.js";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error("Missing required environment variable: MONGODB_URI");
}
const authSecret = process.env.BETTER_AUTH_SECRET;
if (!authSecret) {
  throw new Error("Missing required environment variable: BETTER_AUTH_SECRET");
}

const client = new MongoClient(mongoUri);
await client.connect();

const db = client.db("campus-net");
const auth = betterAuth({
  secret: authSecret,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true },
});

const app = express();
const port = Number(process.env.PORT || 8000);
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

app.use((req, res, next) => {
  const origin = req.get("Origin");

  if (origin && origin !== frontendOrigin) {
    return res.sendStatus(403);
  }

  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Vary", "Origin");
  }

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json({ limit: "20kb" }));

app.get("/", (_req, res) => {
  res.send("Campus-Net API is running.");
});

app.post("/api/events", async (req, res) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    return res.status(401).json({ error: "Sign in to create an event." });
  }

  const result = validateNewEvent(req.body);
  if ("error" in result) {
    return res.status(400).json({ error: result.error });
  }

  await db.collection("events").insertOne({
    ...result.data,
    creatorEmail: session.user.email,
    createdAt: new Date(),
  });

  return res.sendStatus(201);
});

app.use((error, _req, res, _next) => {
  if (error?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }

  console.error("API request failed:", error);
  return res.status(500).json({ error: "Internal server error." });
});

app.listen(port, () => {
  console.log(`Campus-Net API listening on port ${port}`);
});

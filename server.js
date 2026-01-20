
import express, { json } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authroute from "./routes/auth.js";
import userRoute from "./routes/user.js";
import postsRoute from "./routes/posts.js";
import notificationsRoute from "./routes/notifications.js";
import searchRoute from "./routes/search.js";
import feedRoute from "./routes/feed.js";
import studyGroupsRoute from "./routes/studyGroups.js";
import uploadRoute from "./routes/upload.js";
import connectDB from "./controllers/config/mongodb.config.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || "http://localhost:3001",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => res.send("API is running..."));
app.use('/api/auth', authroute);
app.use ("/api/users", userRoute);
app.use('/api/posts', postsRoute);
app.use('/api/notifications', notificationsRoute);
app.use('/api/search', searchRoute);
app.use('/api/feed', feedRoute);
app.use('/api/study-groups', studyGroupsRoute);
app.use('/api/upload', uploadRoute);

const start = async () => {
  try {
    await connectDB();
    app.listen(3000, () => console.log("Server is running on http://localhost:3000"));
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

start();




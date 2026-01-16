
import express, { json } from "express";
import authroute from "./routes/auth.js";
import connectDB from "./controllers/config/mongodb.config.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

app.get("/", (req, res) => res.send("API is running..."));
app.use('/api/auth', authroute);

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




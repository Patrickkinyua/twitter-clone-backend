import express from "express";
import { protectedRoute } from "./ProtectedRoute.js";
import { getHomeFeed, getUserTimeline } from "../controllers/feed.controller.js";

const router = express.Router();

// GET /api/feed/home
router.get('/home', protectedRoute, getHomeFeed);

// GET /api/feed/user/:username
router.get('/user/:username', protectedRoute, getUserTimeline);

export default router;

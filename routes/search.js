import express from "express";
import protectedRoute from "./ProtectedRoute.js";
import { searchUsers, searchPosts } from "../controllers/search.controller.js";

const router = express.Router();

// GET /api/search/users?q=term
router.get('/users', protectedRoute, searchUsers);

// GET /api/search/posts?q=term
router.get('/posts', protectedRoute, searchPosts);

export default router;

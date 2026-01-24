import express from "express";
import protectedRoute from "./ProtectedRoute.js";
import { createPost, getAllPosts, getPostById, updatePost, deletePost, commentPost, likePost, deleteComment } from "../controllers/post.controller.js";




const router = express.Router();


router.post('/create', protectedRoute, createPost);
// Make the /all endpoint public to allow all users to see posts

export default router;
import express from "express";
import protectedRoute from "./ProtectedRoute.js";
import { createPost, getAllPosts, getPostById, updatePost, deletePost, commentPost, likePost } from "../controllers/post.controller.js";




const router = express.Router();


router.post('/create', protectedRoute, createPost);
router.get('/all', protectedRoute, getAllPosts);
router.get('/:id', protectedRoute, getPostById);
router.put('/update/:id', protectedRoute, updatePost);
router.delete('/delete/:id', protectedRoute, deletePost);
router.post('/comment/:id', protectedRoute, commentPost);
router.post("/like/:id", protectedRoute, likePost);
router.post("/id/comment", protectedRoute, commentPost);







export default router;
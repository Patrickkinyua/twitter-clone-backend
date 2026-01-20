import express from "express";
import { protectedRoute } from "./ProtectedRoute.js";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../controllers/notification.controller.js";

const router = express.Router();

router.get('/', protectedRoute, getNotifications);
router.post('/read/:id', protectedRoute, markAsRead);
router.post('/read-all', protectedRoute, markAllAsRead);
router.delete('/:id', protectedRoute, deleteNotification);

export default router;

import express from 'express';
import { protectedRoute } from './ProtectedRoute.js';
import {
  createStudyGroup,
  getAllStudyGroups,
  getStudyGroupById,
  joinStudyGroup,
  leaveStudyGroup,
  updateStudyGroup,
  deleteStudyGroup,
  getUserStudyGroups
} from '../controllers/studyGroup/studyGroup.controller.js';

const router = express.Router();

router.post('/create', protectedRoute, createStudyGroup);
router.get('/all', protectedRoute, getAllStudyGroups);
router.get('/my-groups', protectedRoute, getUserStudyGroups);
router.get('/:id', protectedRoute, getStudyGroupById);
router.post('/join/:id', protectedRoute, joinStudyGroup);
router.post('/leave/:id', protectedRoute, leaveStudyGroup);
router.put('/update/:id', protectedRoute, updateStudyGroup);
router.delete('/delete/:id', protectedRoute, deleteStudyGroup);

export default router;

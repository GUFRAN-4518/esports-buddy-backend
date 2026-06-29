import express from 'express';
import {
  applyToPost,
  getPostApplications,
  updateApplicationStatus,
  getMyApplications
} from '../controllers/applicationController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/:postId', protect, applyToPost);
router.get('/post/:postId', protect, getPostApplications);
router.put('/:id/status', protect, updateApplicationStatus);
router.get('/my-applications', protect, getMyApplications);

export default router;
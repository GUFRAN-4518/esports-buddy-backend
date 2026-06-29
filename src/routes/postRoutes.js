import express from 'express';
import {
  createPost,
  getActivePosts,
  deletePost
} from '../controllers/postController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getActivePosts)
  .post(protect, createPost);

router.route('/:id')
  .delete(protect, deletePost);

export default router;
import express from 'express';
import { updateProfile, deleteUserProfile } from '../controllers/userController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Route: PUT /api/users/profile
router.put('/profile', protect, updateProfile);
router.delete('/profile', protect, deleteUserProfile);

export default router;
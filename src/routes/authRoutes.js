import express from 'express';
import { registerPlayer, loginPlayer, logoutPlayer, verifyEmail, requestPasswordReset, resetPasswordWithOtp} from '../controllers/authController.js';

const router = express.Router();

router.post('/register', registerPlayer);
router.post('/login', loginPlayer);
router.post('/logout', logoutPlayer);
router.post('/verify', verifyEmail);
router.post('/forgot-password', requestPasswordReset);
router.post('/reset-password', resetPasswordWithOtp);   

export default router;
import express from 'express';
import {
  createTeam,
  getTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  removeTeamMember
} from '../controllers/teamController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getTeams) 
  .post(protect, createTeam);

router.route('/:id')
  .get(getTeamById)
  .put(protect, updateTeam)
  .delete(protect, deleteTeam);

router.put('/:teamId/remove/:memberId', protect, removeTeamMember);

export default router;
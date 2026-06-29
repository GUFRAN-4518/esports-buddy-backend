import Application from '../models/Application.js';
import RecruitmentPost from '../models/RecruitmentPost.js';
import Team from '../models/Team.js';
import { GAME_CONFIG } from '../config/gameConfig.js';

export const createPost = async (req, res) => {
  try {
    const { teamId, requiredRole, description, game } = req.body;

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ message: 'Team not found' });

    const gameRules = GAME_CONFIG[game];
    if (!gameRules || !gameRules.roles.includes(requiredRole)) {
      return res.status(400).json({ 
        message: `Invalid role for ${game}. Allowed roles: ${gameRules?.roles.join(', ') || 'None'}` 
      });
    }

    const post = await RecruitmentPost.create({
      team: team._id,
      game: game, 
      createdBy: req.user._id,
      requiredRole,
      description
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getActivePosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const { game } = req.query; 

    const query = { isActive: true }; 

    if (game) {
      query.game = game;
    }

    const posts = await RecruitmentPost.find(query)
      .populate('team', 'name logoUrl game') 
      .populate('createdBy', 'username email profiles')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await RecruitmentPost.countDocuments(query);

    res.json({
      posts,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deletePost = async (req, res) => {
  try {
    const post = await RecruitmentPost.findById(req.params.id).populate('team');
    
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.team.captain.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await Application.deleteMany({ post: req.params.id });

    await post.deleteOne();
    res.json({ message: 'Post removed successfully and applications cleared' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
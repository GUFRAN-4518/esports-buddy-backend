import Application from '../models/Application.js';
import RecruitmentPost from '../models/RecruitmentPost.js';
import Team from '../models/Team.js';
import User from '../models/User.js';
import { GAME_CONFIG } from '../config/gameConfig.js';

export const applyToPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { message, videoUrl } = req.body;
    const userId = req.user.id;

    const currentUser = await User.findById(userId);
    if (currentUser.team) {
      return res.status(400).json({ message: 'You are already on a team and cannot apply.' });
    }

    const post = await RecruitmentPost.findById(postId);
    if (!post || !post.isActive) {
      return res.status(404).json({ message: 'Post not found or inactive.' });
    }

    const application = await Application.create({
      applicant: userId,
      post: postId,
      message,
      videoUrl 
    });

    res.status(201).json(application);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already applied to this post.' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user.id })
      .populate({
        path: 'post',
        populate: { path: 'team' } 
      });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getPostApplications = async (req, res) => {
  try {
    const post = await RecruitmentPost.findById(req.params.postId).populate('team');
    
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.team.captain.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the captain can view these applications.' });
    }

    const applications = await Application.find({ post: req.params.postId })
      .populate('applicant', 'username email profiles')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body; 
    const applicationId = req.params.id;

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status update.' });
    }

    const application = await Application.findById(applicationId)
      .populate({
        path: 'post',
        populate: { path: 'team' }
      });

    if (!application) return res.status(404).json({ message: 'Application not found' });
    
    const team = application.post.team;
    
    const postGame = application.post.game; 
    
    if (team.captain.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this application.' });
    }

    if (status === 'accepted') {
      const applicant = await User.findById(application.applicant);
      
      if (applicant.team) {
        application.status = 'rejected';
        await application.save();
        return res.status(400).json({ message: 'Player has already joined another team.' });
      }

      const { GAME_CONFIG } = await import('../config/gameConfig.js');
      const gameRules = GAME_CONFIG[postGame]; 
      const currentTeamSize = 1 + team.roster.length; 
      
      if (currentTeamSize >= gameRules.teamSize) {
        return res.status(400).json({ 
          message: `${postGame} squads are capped at ${gameRules.teamSize} members. Squad is full.` 
        });
      }

      await Team.findByIdAndUpdate(team._id, { $addToSet: { roster: applicant._id } });
      applicant.team = team._id;
      await applicant.save();
    }

    application.status = status;
    await application.save();

    res.json({ message: `Application ${status} successfully.`, application });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
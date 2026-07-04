import Team from '../models/Team.js';
import User from '../models/User.js';
import Application from '../models/Application.js';
import RecruitmentPost from '../models/RecruitmentPost.js';


export const createTeam = async (req, res) => {
  try {
    const { name, logoUrl } = req.body;
    const userId = req.user.id;

    const currentUser = await User.findById(userId);
    if (currentUser.team) {
      return res.status(400).json({ message: 'You are already part of a team.' });
    }

    const team = await Team.create({
      name,
      logoUrl,
      captain: userId,
      roster: [userId],
    });

    currentUser.team = team._id;
    await currentUser.save();

    const populatedTeam = await Team.findById(team._id)
      .populate('roster', 'username inGameUid email primaryRole profiles')
      .populate('captain', 'username profiles');

    res.status(201).json(populatedTeam);
    
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Team name already exists.' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};



export const removeTeamMember = async (req, res) => {
  try {
    const { teamId, memberId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    if (team.captain.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the captain can modify the roster' });
    }

    if (memberId === team.captain.toString()) {
      return res.status(400).json({ message: 'Captains cannot kick themselves. Transfer ownership or disband the team instead.' });
    }

    team.roster = team.roster.filter(id => id.toString() !== memberId);
    await team.save();

    await User.findByIdAndUpdate(memberId, { team: null });

    const teamPosts = await RecruitmentPost.find({ team: teamId });
    const postIds = teamPosts.map(post => post._id);

    await Application.deleteMany({
      applicant: memberId,
      post: { $in: postIds }
    });

    res.status(200).json({ message: 'Player removed from squad', team });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getTeams = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    const team = await Team.findOne({
      $or: [
        { captain: userId },
        { roster: { $in: [userId] } }
      ]
    })
      .populate('roster', 'username inGameUid email primaryRole profiles')
      .populate('captain', 'username profiles');

    if (!team) {
      return res.status(200).json(null);
    }

    res.status(200).json(team);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


export const getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('captain', 'username inGameUid primaryRole profiles')
      .populate('roster', 'username primaryRole secondaryRole inGameUid profiles');

    if (!team) return res.status(404).json({ message: 'Team not found' });

    res.json(team);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


export const updateTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) return res.status(404).json({ message: 'Team not found' });
    if (team.captain.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this team' });
    }

    const updatedTeam = await Team.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { returnDocument: 'after', runValidators: true }
    );

    res.json(updatedTeam);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) return res.status(404).json({ message: 'Team not found' });
    if (team.captain.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this team' });
    }

    await RecruitmentPost.deleteMany({ team: team._id });

    await User.updateMany(
      { _id: { $in: team.roster } },
      { $set: { team: null } }
    );

    await team.deleteOne();

    res.json({ message: 'Team and all related posts removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
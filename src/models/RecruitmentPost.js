import mongoose from 'mongoose';

const recruitmentPostSchema = new mongoose.Schema({
  team: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Team', 
    required: true 
  },
  game: { 
    type: String, 
    enum: ['BGMI', 'VALORANT', 'CODM', 'Free Fire'], 
    required: true 
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  requiredRole: { 
    type: String, 
    required: true 
  },
  description: { type: String, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

recruitmentPostSchema.index({ game: 1, requiredRole: 1 });
recruitmentPostSchema.index({ requiredRole: 1 });
recruitmentPostSchema.index({ team: 1 });
recruitmentPostSchema.index({ createdAt: -1 });

export default mongoose.model('RecruitmentPost', recruitmentPostSchema);
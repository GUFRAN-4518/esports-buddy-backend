import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RecruitmentPost',
    required: true
  },
  message: {
    type: String,
    required: true
  },
  videoUrl: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  }
}, { timestamps: true });

applicationSchema.index({ applicant: 1, post: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
import mongoose from 'mongoose';

const siteStatSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    unique: true 
  },
  count: { 
    type: Number, 
    default: 0 
  }
});

export default mongoose.model('SiteStat', siteStatSchema);
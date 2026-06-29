import SiteStat from '../models/SiteStat.js';

export const getAndIncrementVisitors = async (req, res) => {
  try {
    const stat = await SiteStat.findOneAndUpdate(
      { name: 'total_visitors' },
      { $inc: { count: 1 } },
      { returnDocument: 'after', upsert: true } 
    );
    
    res.json({ count: stat.count });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
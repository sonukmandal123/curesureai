import Record from '../models/Record.js';
import User from '../models/User.js';
import { generateHealthInsights } from '../services/aiService.js';

// @desc    Get all records for logged in patient
// @route   GET /api/records
export const getMyRecords = async (req, res) => {
  try {
    const records = await Record.find({ patient: req.user._id }).sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get medical profile summary
// @route   GET /api/records/profile
export const getMedicalProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json({
        bloodGroup: user.bloodGroup || 'O+',
        allergies: user.allergies || [],
        conditions: user.chronicConditions || [],
        insurance: user.insuranceProvider || 'None',
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get AI generated insights for dashboard
// @route   GET /api/records/insights
export const getDashboardInsights = async (req, res) => {
  try {
    const records = await Record.find({ patient: req.user._id }).sort({ date: -1 }).limit(5);
    
    if (records.length === 0) {
      return res.json([{ type: 'success', title: 'Welcome!', description: 'Upload your first record to see AI insights.' }]);
    }

    const timelineText = records.map(r => `${r.date.toDateString()}: ${r.type} - ${r.title}`).join('\n');
    const insights = await generateHealthInsights(timelineText);
    
    res.json(insights);
  } catch (error) {
    console.error('Insights error:', error);
    res.status(500).json({ message: 'Failed to generate insights' });
  }
};

import User from '../models/User.js';

// @desc    Get user profile
// @route   GET /api/users/me
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        gender: user.gender,
        dob: user.dob,
        address: user.address,
        bloodGroup: user.bloodGroup || 'Not set',
        allergies: user.allergies || [],
        chronicConditions: user.chronicConditions || [],
        insuranceProvider: user.insuranceProvider || 'Not set',
        insuranceId: user.insuranceId || 'Not set',
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Profile Fetch Error:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/update
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;
      user.gender = req.body.gender || user.gender;
      user.dob = req.body.dob || user.dob;
      user.address = req.body.address || user.address;
      user.bloodGroup = req.body.bloodGroup || user.bloodGroup;
      user.insuranceProvider = req.body.insuranceProvider || user.insuranceProvider;
      user.insuranceId = req.body.insuranceId || user.insuranceId;

      // Convert comma-separated string to array for tags (Frontend might send string)
      if (req.body.allergies) {
        user.allergies = Array.isArray(req.body.allergies) 
          ? req.body.allergies 
          : req.body.allergies.split(',').map(item => item.trim());
      }

      if (req.body.chronicConditions) {
        user.chronicConditions = Array.isArray(req.body.chronicConditions)
          ? req.body.chronicConditions
          : req.body.chronicConditions.split(',').map(item => item.trim());
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        gender: updatedUser.gender,
        dob: updatedUser.dob,
        address: updatedUser.address,
        bloodGroup: updatedUser.bloodGroup,
        allergies: updatedUser.allergies,
        chronicConditions: updatedUser.chronicConditions,
        insuranceProvider: updatedUser.insuranceProvider,
        insuranceId: updatedUser.insuranceId,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Update Error:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

const User = require('../models/User');
const Note = require('../models/Note');
const Chat = require('../models/Chat');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found' });

    const [noteCount, chatCount] = await Promise.all([
      Note.countDocuments({ author: user._id }),
      Chat.countDocuments({ author: user._id }),
    ]);

    res.json({ ...user.toPublicJSON(), noteCount, chatCount });
  } catch (err) {
    next(err);
  }
};

exports.getUserNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ author: req.params.id })
      .sort({ createdAt: -1 })
      .populate('author', 'name avatar');
    res.json(notes);
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, bio, avatar } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (avatar !== undefined) updates.avatar = avatar;

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-passwordHash');
    res.json(user.toPublicJSON());
  } catch (err) {
    next(err);
  }
};

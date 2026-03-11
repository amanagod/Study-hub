const User = require('../models/User');
const Note = require('../models/Note');
const Chat = require('../models/Chat');
const fs = require('fs');

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await Note.deleteMany({ author: req.params.id });
    await Chat.deleteMany({ author: req.params.id });
    res.json({ message: 'User and their content deleted' });
  } catch (err) {
    next(err);
  }
};

exports.deleteAnyNote = async (req, res, next) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    fs.unlink(note.url, () => {});
    res.json({ message: 'Note deleted' });
  } catch (err) {
    next(err);
  }
};

exports.deleteAnyChat = async (req, res, next) => {
  try {
    const chat = await Chat.findByIdAndDelete(req.params.id);
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    await Chat.deleteMany({ parentId: req.params.id });
    res.json({ message: 'Chat deleted' });
  } catch (err) {
    next(err);
  }
};

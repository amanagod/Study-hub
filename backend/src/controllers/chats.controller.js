const Chat = require('../models/Chat');

exports.getAllChats = async (req, res, next) => {
  try {
    const { limit, page = 1 } = req.query;
    const pageSize = parseInt(limit) || 12;
    const pageNum = parseInt(page) || 1;

    const filter = { parentId: null };

    const [chats, total] = await Promise.all([
      Chat.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * pageSize)
        .limit(pageSize)
        .populate('author', 'name avatar'),
      Chat.countDocuments(filter),
    ]);

    res.json({ chats, total, page: pageNum, totalPages: Math.ceil(total / pageSize) });
  } catch (err) {
    next(err);
  }
};

exports.getReplies = async (req, res, next) => {
  try {
    const replies = await Chat.find({ parentId: req.params.id })
      .sort({ createdAt: 1 })
      .populate('author', 'name avatar');
    res.json(replies);
  } catch (err) {
    next(err);
  }
};

exports.createChat = async (req, res, next) => {
  try {
    const chat = await Chat.create({
      name: req.user.name,
      description: req.body.description,
      author: req.user._id,
      parentId: req.body.parentId || null,
    });
    const populated = await chat.populate('author', 'name avatar');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
};

exports.updateChat = async (req, res, next) => {
  try {
    const chat = await Chat.findById(req.params.id);
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    if (chat.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }
    if (req.body.description !== undefined) chat.description = req.body.description;
    await chat.save();
    await chat.populate('author', 'name avatar');
    res.json(chat);
  } catch (err) {
    next(err);
  }
};

exports.deleteChat = async (req, res, next) => {
  try {
    const chat = await Chat.findById(req.params.id);
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    if (chat.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }
    await Chat.deleteMany({ parentId: req.params.id });
    await chat.deleteOne();
    res.json({ message: 'Chat deleted' });
  } catch (err) {
    next(err);
  }
};

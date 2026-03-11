const Note = require('../models/Note');
const Bookmark = require('../models/Bookmark');
const fs = require('fs');

exports.getAllNotes = async (req, res, next) => {
  try {
    const { limit, page = 1, search, category, sort } = req.query;
    const pageSize = parseInt(limit) || 12;
    const pageNum = parseInt(page) || 1;

    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (category && category !== 'All') filter.category = category;

    const sortOption = sort === 'popular' ? { downloads: -1 } : { createdAt: -1 };

    const [notes, total] = await Promise.all([
      Note.find(filter)
        .sort(sortOption)
        .skip((pageNum - 1) * pageSize)
        .limit(pageSize)
        .populate('author', 'name avatar'),
      Note.countDocuments(filter),
    ]);

    res.json({ notes, total, page: pageNum, totalPages: Math.ceil(total / pageSize) });
  } catch (err) {
    next(err);
  }
};

exports.downloadNote = async (req, res, next) => {
  try {
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    );
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.download(note.url);
  } catch (err) {
    next(err);
  }
};

exports.createNote = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'File is required' });
    const tags = req.body.tags ? req.body.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];
    const note = await Note.create({
      name: req.body.name,
      description: req.body.description,
      url: req.file.path,
      author: req.user._id,
      category: req.body.category || 'Other',
      tags,
    });
    const populated = await note.populate('author', 'name avatar');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
};

exports.updateNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    if (note.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }
    const { name, description, category, tags } = req.body;
    if (name !== undefined) note.name = name;
    if (description !== undefined) note.description = description;
    if (category !== undefined) note.category = category;
    if (tags !== undefined) note.tags = tags.split(',').map((t) => t.trim()).filter(Boolean);
    await note.save();
    await note.populate('author', 'name avatar');
    res.json(note);
  } catch (err) {
    next(err);
  }
};

exports.deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    if (note.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }
    fs.unlink(note.url, () => {});
    await note.deleteOne();
    await Bookmark.deleteMany({ note: req.params.id });
    res.json({ message: 'Note deleted' });
  } catch (err) {
    next(err);
  }
};

exports.toggleLike = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    const idx = note.likes.indexOf(req.user._id);
    if (idx === -1) {
      note.likes.push(req.user._id);
    } else {
      note.likes.splice(idx, 1);
    }
    await note.save();
    res.json({ liked: idx === -1, likesCount: note.likes.length });
  } catch (err) {
    next(err);
  }
};

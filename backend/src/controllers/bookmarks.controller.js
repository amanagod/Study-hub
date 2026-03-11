const Bookmark = require('../models/Bookmark');

exports.toggleBookmark = async (req, res, next) => {
  try {
    const existing = await Bookmark.findOne({ user: req.user._id, note: req.params.noteId });
    if (existing) {
      await existing.deleteOne();
      return res.json({ bookmarked: false });
    }
    await Bookmark.create({ user: req.user._id, note: req.params.noteId });
    res.json({ bookmarked: true });
  } catch (err) {
    next(err);
  }
};

exports.getMyBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate({ path: 'note', populate: { path: 'author', select: 'name avatar' } })
      .sort({ createdAt: -1 });
    const notes = bookmarks.map((b) => b.note).filter(Boolean);
    res.json(notes);
  } catch (err) {
    next(err);
  }
};

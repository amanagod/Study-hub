const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const notesRoutes = require('./notes.routes');
const chatsRoutes = require('./chats.routes');
const usersRoutes = require('./users.routes');
const adminRoutes = require('./admin.routes');
const bookmarksRoutes = require('./bookmarks.routes');

router.use('/auth', authRoutes);
router.use('/notes', notesRoutes);
router.use('/chats', chatsRoutes);
router.use('/users', usersRoutes);
router.use('/admin', adminRoutes);
router.use('/bookmarks', bookmarksRoutes);

module.exports = router;

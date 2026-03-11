const express = require('express');
const router = express.Router();
const bookmarksController = require('../controllers/bookmarks.controller');
const { auth } = require('../middleware/auth');

router.use(auth);
router.get('/', bookmarksController.getMyBookmarks);
router.post('/:noteId', bookmarksController.toggleBookmark);

module.exports = router;

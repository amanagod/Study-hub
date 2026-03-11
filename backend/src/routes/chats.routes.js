const express = require('express');
const router = express.Router();
const chatsController = require('../controllers/chats.controller');
const { auth } = require('../middleware/auth');

router.get('/', chatsController.getAllChats);
router.post('/', auth, chatsController.createChat);
router.get('/:id/replies', chatsController.getReplies);
router.put('/:id', auth, chatsController.updateChat);
router.delete('/:id', auth, chatsController.deleteChat);

module.exports = router;

const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users.controller');
const { auth } = require('../middleware/auth');

router.put('/me', auth, usersController.updateProfile);
router.get('/:id', usersController.getProfile);
router.get('/:id/notes', usersController.getUserNotes);

module.exports = router;

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { auth } = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.use(auth, authorize('admin'));

router.get('/users', adminController.getAllUsers);
router.delete('/users/:id', adminController.deleteUser);
router.delete('/notes/:id', adminController.deleteAnyNote);
router.delete('/chats/:id', adminController.deleteAnyChat);

module.exports = router;

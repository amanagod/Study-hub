const express = require('express');
const router = express.Router();
const notesController = require('../controllers/notes.controller');
const upload = require('../middleware/upload');
const { auth, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, notesController.getAllNotes);
router.post('/', auth, upload.single('file'), notesController.createNote);
router.get('/:id/download', notesController.downloadNote);
router.put('/:id', auth, notesController.updateNote);
router.delete('/:id', auth, notesController.deleteNote);
router.post('/:id/like', auth, notesController.toggleLike);

module.exports = router;

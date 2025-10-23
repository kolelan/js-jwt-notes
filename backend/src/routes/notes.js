const express = require('express');
const passport = require('passport');
const Note = require('../models/Note');
const Folder = require('../models/Folder');

const router = express.Router();

// All routes require authentication
router.use(passport.authenticate('jwt', { session: false }));

// Get all notes for user
router.get('/', async (req, res) => {
    try {
        const notes = await Note.find({ user: req.user._id })
            .populate('folder', 'name')
            .sort({ updatedAt: -1 });
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get notes by folder
router.get('/folder/:folderId', async (req, res) => {
    try {
        const notes = await Note.find({
            user: req.user._id,
            folder: req.params.folderId
        }).sort({ updatedAt: -1 });
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create note
router.post('/', async (req, res) => {
    try {
        const { title, content, folderId, tags } = req.body;

        const note = new Note({
            title,
            content,
            folder: folderId,
            user: req.user._id,
            tags: tags || []
        });

        await note.save();
        await note.populate('folder', 'name');
        res.status(201).json(note);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update note
router.put('/:id', async (req, res) => {
    try {
        const { title, content, folderId, tags, isFavorite } = req.body;

        const note = await Note.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { title, content, folder: folderId, tags, isFavorite },
            { new: true }
        ).populate('folder', 'name');

        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }

        res.json(note);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete note
router.delete('/:id', async (req, res) => {
    try {
        const note = await Note.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }

        res.json({ message: 'Note deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
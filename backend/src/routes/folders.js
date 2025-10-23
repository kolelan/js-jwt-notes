const express = require('express');
const passport = require('passport');
const Folder = require('../models/Folder');

const router = express.Router();

router.use(passport.authenticate('jwt', { session: false }));

// Get folder tree
router.get('/tree', async (req, res) => {
    try {
        const folders = await Folder.find({ user: req.user._id });

        const buildTree = (parentId = null) => {
            return folders
                .filter(folder =>
                    (parentId === null && !folder.parent) ||
                    folder.parent?.toString() === parentId
                )
                .map(folder => ({
                    ...folder.toObject(),
                    children: buildTree(folder._id.toString())
                }));
        };

        const tree = buildTree();
        res.json(tree);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create folder
router.post('/', async (req, res) => {
    try {
        const { name, parentId } = req.body;

        let path = [];
        if (parentId) {
            const parentFolder = await Folder.findOne({
                _id: parentId,
                user: req.user._id
            });
            if (!parentFolder) {
                return res.status(404).json({ message: 'Parent folder not found' });
            }
            path = [...parentFolder.path, parentId];
        }

        const folder = new Folder({
            name,
            parent: parentId || null,
            user: req.user._id,
            path
        });

        await folder.save();
        res.status(201).json(folder);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update folder
router.put('/:id', async (req, res) => {
    try {
        const { name } = req.body;

        const folder = await Folder.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { name },
            { new: true }
        );

        if (!folder) {
            return res.status(404).json({ message: 'Folder not found' });
        }

        res.json(folder);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete folder
router.delete('/:id', async (req, res) => {
    try {
        // Check if folder has subfolders or notes
        const hasSubfolders = await Folder.exists({
            parent: req.params.id,
            user: req.user._id
        });

        const hasNotes = await require('../models/Note').exists({
            folder: req.params.id,
            user: req.user._id
        });

        if (hasSubfolders || hasNotes) {
            return res.status(400).json({
                message: 'Cannot delete folder that contains notes or subfolders'
            });
        }

        const folder = await Folder.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!folder) {
            return res.status(404).json({ message: 'Folder not found' });
        }

        res.json({ message: 'Folder deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
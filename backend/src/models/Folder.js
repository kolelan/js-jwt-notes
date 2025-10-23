const mongoose = require('mongoose');

const folderSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Folder',
        default: null
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    path: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Folder'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

folderSchema.index({ user: 1, parent: 1 });
folderSchema.index({ user: 1, path: 1 });

module.exports = mongoose.model('Folder', folderSchema);
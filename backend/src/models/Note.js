const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true
    },
    folder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Folder',
        required: false
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    tags: [String],
    isFavorite: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

noteSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

noteSchema.index({ user: 1, folder: 1 });
noteSchema.index({ user: 1, isFavorite: 1 });
noteSchema.index({ user: 1, tags: 1 });

module.exports = mongoose.model('Note', noteSchema);
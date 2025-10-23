const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        sparse: true,
        unique: true
    },
    password: {
        type: String,
        select: false
    },
    name: {
        type: String,
        required: true
    },
    avatar: String,
    authProvider: {
        type: String,
        enum: ['local', 'google', 'vkontakte'],
        default: 'local'
    },
    socialId: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
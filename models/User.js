const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    lastMessage: { type: Date, default: Date.now } // Pour éviter le spam d'XP
});

module.exports = mongoose.model('User', userSchema);
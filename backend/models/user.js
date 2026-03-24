const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({
    username: String,
    favorites: [String] // Array of city names like ["Jakarta", "Bandung"]
});
module.exports = mongoose.model('User', UserSchema);
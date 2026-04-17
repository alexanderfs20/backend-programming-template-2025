const mongoose = require('mongoose');

const prizeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  totalQuota: { type: Number, required: true },
  remainingQuota: { type: Number, required: true }
}, { collection: 'prizes' }); // <-- WAJIB TAMBAHKAN INI BRO!


module.exports = mongoose.model('Prize', prizeSchema);
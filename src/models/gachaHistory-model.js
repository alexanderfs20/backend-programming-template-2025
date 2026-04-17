const mongoose = require('mongoose');

const gachaHistorySchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  prizeWon: { type: mongoose.Schema.Types.ObjectId, ref: 'Prize', default: null },
  isWin: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('GachaHistory', gachaHistorySchema);

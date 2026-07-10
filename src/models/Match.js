const mongoose = require('mongoose');

const setSchema = new mongoose.Schema({
  score1: { type: Number, default: null },
  score2: { type: Number, default: null },
}, { _id: false });

const matchSchema = new mongoose.Schema({
  matchNumber: { type: Number, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  court: { type: Number, required: true },
  category: { type: String, enum: ['A', 'B', 'C'], required: true },
  round: { type: String, enum: ['group', 'semi', 'final', 'third_place'], default: 'group' },
  team1: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: false, default: null },
  team2: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: false, default: null },
  score1: { type: Number, default: null },
  score2: { type: Number, default: null },
  sets: [setSchema],
  isCompleted: { type: Boolean, default: false },
  winner: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null },
}, { timestamps: true });

matchSchema.index({ date: 1, time: 1 });
matchSchema.index({ category: 1, round: 1 });
matchSchema.index({ team1: 1 });
matchSchema.index({ team2: 1 });

module.exports = mongoose.model('Match', matchSchema);

const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  players: [{ type: String, required: true }],
  category: { type: String, enum: ['A', 'B', 'C'], required: true },
  group: { type: String, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], required: true },
}, { timestamps: true });

teamSchema.index({ group: 1 });
teamSchema.index({ category: 1 });

module.exports = mongoose.model('Team', teamSchema);

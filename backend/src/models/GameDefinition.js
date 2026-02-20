const mongoose = require('mongoose');

const gameDefinitionSchema = new mongoose.Schema({
  gameId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  gameType: { type: String, enum: ['quiz', 'coding', 'simulation'], required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  skillTags: [String],
  timeLimitSeconds: { type: Number },
  maxScore: { type: Number, default: 100 },
  content: { type: mongoose.Schema.Types.Mixed, required: true },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.models.GameDefinition || mongoose.model('GameDefinition', gameDefinitionSchema);

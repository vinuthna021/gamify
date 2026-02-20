const mongoose = require('mongoose');

const gameSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  gameId: { type: String, required: true },
  gameType: { type: String, enum: ['quiz', 'coding', 'simulation'] },
  score: { type: Number, default: 0 },
  maxScore: { type: Number, default: 0 },
  timeSpentSeconds: { type: Number, default: 0 },
  timeLimitSeconds: { type: Number },
  accuracy: { type: Number },
  attempts: { type: Number, default: 1 },
  completed: { type: Boolean, default: false },
  skillTags: [String],
  difficulty: { type: String },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.models.GameSession || mongoose.model('GameSession', gameSessionSchema);

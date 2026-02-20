const { getAdapter } = require('../../db/adapters');
const { loadFromDb, listGames } = require('../gameEngine/loader');

function getWeakSkills(user, threshold = 60) {
  const skills = user.skills || [];
  return skills.filter((s) => (s.score || 0) < threshold).map((s) => s.tag);
}

function getStrongSkills(user, threshold = 75) {
  const skills = user.skills || [];
  return skills.filter((s) => (s.score || 0) >= threshold).map((s) => s.tag);
}

function difficultyRank(d) {
  return { easy: 1, medium: 2, hard: 3 }[d] || 2;
}

async function recommendNext(userId) {
  const adapter = getAdapter('users');
  const user = adapter ? adapter.findOne((u) => u._id === userId) : null;
  if (!user) return { recommended: [], reason: 'User not found' };

  const weak = getWeakSkills(user);
  const strong = getStrongSkills(user);
  const sessionsAdapter = getAdapter('gameSessions');
  const playedGameIds = sessionsAdapter ? [...new Set(sessionsAdapter.find((s) => s.userId === userId).map((s) => s.gameId))] : [];
  const allGames = await listGames();

  const scored = allGames.map((g) => {
    let score = 0;
    const tags = g.skillTags || [];
    tags.forEach((t) => {
      if (weak.includes(t)) score += 3;
      if (strong.includes(t)) score += 1;
    });
    const played = playedGameIds.includes(g.gameId);
    if (played) score -= 2;
    const diffRank = difficultyRank(g.difficulty);
    const userLevel = user.level || 1;
    if (userLevel >= 3 && diffRank < 2) score += 1;
    if (userLevel < 2 && diffRank > 2) score -= 2;
    return { game: g, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const recommended = scored.slice(0, 5).map((s) => ({ ...s.game, recommendScore: s.score }));

  return {
    recommended,
    weakSkills: weak,
    strongSkills: strong,
    reason: weak.length ? 'Focus on weak skills' : 'Explore more games',
  };
}

async function getLearningPath(userId, limit = 5) {
  const rec = await recommendNext(userId);
  return {
    path: rec.recommended.slice(0, limit),
    weakSkills: rec.weakSkills,
    strongSkills: rec.strongSkills,
  };
}

module.exports = { recommendNext, getLearningPath, getWeakSkills, getStrongSkills };

const { getAdapter } = require('../../db/adapters');

function studentAnalytics(userId) {
  const usersAdapter = getAdapter('users');
  const sessionsAdapter = getAdapter('gameSessions');
  const user = usersAdapter ? usersAdapter.findOne((u) => u._id === userId) : null;
  if (!user) return null;

  const sessions = sessionsAdapter ? sessionsAdapter.find((s) => s.userId === userId) : [];

  const byGame = {};
  sessions.forEach((s) => {
    if (!byGame[s.gameId]) byGame[s.gameId] = { count: 0, totalScore: 0, totalMax: 0 };
    byGame[s.gameId].count++;
    byGame[s.gameId].totalScore += s.score || 0;
    byGame[s.gameId].totalMax += s.maxScore || 0;
  });

  const bySkill = {};
  sessions.forEach((s) => {
    (s.skillTags || []).forEach((tag) => {
      if (!bySkill[tag]) bySkill[tag] = { attempts: 0, totalScore: 0 };
      bySkill[tag].attempts++;
      bySkill[tag].totalScore += s.score || 0;
    });
  });

  const scoreTrend = sessions
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .slice(-30)
    .map((s) => ({
      date: (s.createdAt || s.updatedAt || '').slice(0, 10),
      score: s.score,
      maxScore: s.maxScore,
      gameId: s.gameId,
    }));

  return {
    user: { name: user.name, xp: user.xp, level: user.level, streak: user.streak, badges: user.badges },
    totalSessions: sessions.length,
    byGame: Object.entries(byGame).map(([gameId, v]) => ({
      gameId,
      attempts: v.count,
      avgScore: v.count ? Math.round((v.totalScore / v.totalMax) * 100) : 0,
    })),
    bySkill: Object.entries(bySkill).map(([tag, v]) => ({
      tag,
      attempts: v.attempts,
      avgScore: v.attempts ? Math.round(v.totalScore / v.attempts) : 0,
    })),
    scoreTrend,
  };
}

function adminAnalytics() {
  const usersAdapter = getAdapter('users');
  const sessionsAdapter = getAdapter('gameSessions');
  const gamesAdapter = getAdapter('gameDefinitions');

  const users = usersAdapter ? usersAdapter.read() : [];
  const sessions = sessionsAdapter ? sessionsAdapter.read() : [];
  const games = gamesAdapter ? gamesAdapter.read() : [];

  const byRole = users.reduce((acc, u) => {
    acc[u.role || 'student'] = (acc[u.role || 'student'] || 0) + 1;
    return acc;
  }, {});

  const engagement = sessions.length ? sessions.length / Math.max(1, users.filter((u) => u.role === 'student').length) : 0;

  const skillHeatmap = {};
  sessions.forEach((s) => {
    (s.skillTags || []).forEach((tag) => {
      skillHeatmap[tag] = (skillHeatmap[tag] || 0) + 1;
    });
  });

  const gamePopularity = {};
  sessions.forEach((s) => {
    gamePopularity[s.gameId] = (gamePopularity[s.gameId] || 0) + 1;
  });

  return {
    totalUsers: users.length,
    totalSessions: sessions.length,
    totalGames: games.length,
    byRole,
    avgSessionsPerStudent: Math.round(engagement * 10) / 10,
    skillHeatmap: Object.entries(skillHeatmap).map(([tag, count]) => ({ tag, count })),
    gamePopularity: Object.entries(gamePopularity).map(([gameId, count]) => ({ gameId, count })),
  };
}

module.exports = { studentAnalytics, adminAnalytics };

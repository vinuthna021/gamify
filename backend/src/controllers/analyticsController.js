const { studentAnalytics, adminAnalytics } = require('../engines/analyticsEngine/aggregator');
const { getAdapter } = require('../db/adapters');

async function getStudentAnalytics(req, res) {
  try {
    const userId = req.query.userId || req.userId;
    if (req.userRole !== 'admin' && req.userRole !== 'mentor' && userId !== req.userId) {
      return res.status(403).json({ error: 'Not allowed to view this user' });
    }
    const data = studentAnalytics(userId);
    if (!data) return res.status(404).json({ error: 'User not found' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Analytics failed' });
  }
}

async function getAdminAnalytics(req, res) {
  try {
    const data = adminAnalytics();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Admin analytics failed' });
  }
}

async function getLeaderboard(req, res) {
  try {
    const adapter = getAdapter('users');
    const users = adapter ? adapter.read() : [];
    const students = users.filter((u) => u.role === 'student');
    const sorted = [...students].sort((a, b) => (b.xp || 0) - (a.xp || 0));
    const leaderboard = sorted.slice(0, 50).map((u, i) => ({
      rank: i + 1,
      name: u.name,
      xp: u.xp || 0,
      level: u.level || 1,
      streak: u.streak || 0,
      badgesCount: (u.badges || []).length,
    }));
    res.json({ leaderboard });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Leaderboard failed' });
  }
}

module.exports = { getStudentAnalytics, getAdminAnalytics, getLeaderboard };

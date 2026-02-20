const { getAdapter } = require('../../db/adapters');

function ensureSkills(user, skillTags, accuracy, responseTimeSeconds, attempts) {
  const skills = user.skills || [];
  const updated = [...skills];
  (skillTags || []).forEach((tag) => {
    const existing = updated.find((s) => s.tag === tag);
    const score = typeof accuracy === 'number' ? accuracy : 0;
    const respTime = typeof responseTimeSeconds === 'number' ? responseTimeSeconds : 0;
    if (existing) {
      const totalAttempts = (existing.attempts || 0) + (attempts || 1);
      const prevScore = (existing.score || 0) * (existing.attempts || 0);
      existing.score = (prevScore + score) / totalAttempts;
      existing.attempts = totalAttempts;
      existing.lastResponseTime = respTime;
    } else {
      updated.push({ tag, score, attempts: attempts || 1, lastResponseTime: respTime });
    }
  });
  return updated;
}

function updateStreak(user) {
  const today = new Date().toISOString().slice(0, 10);
  const last = user.lastActiveDate || '';
  let streak = user.streak || 0;
  if (last !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (last === yesterday) streak += 1;
    else if (last !== today) streak = 1;
  }
  return { streak, lastActiveDate: today };
}

function xpForSession(score, maxScore, difficulty, completed) {
  if (!completed) return 0;
  const ratio = maxScore ? score / maxScore : 0;
  const base = Math.round(ratio * 50);
  const diffMultiplier = { easy: 0.8, medium: 1, hard: 1.3 }[difficulty] || 1;
  return Math.max(0, Math.round(base * diffMultiplier));
}

function levelFromXp(xp) {
  let level = 1;
  let required = 100;
  let current = xp;
  while (current >= required) {
    current -= required;
    level++;
    required = Math.min(1000, required + 50);
  }
  return { level, currentXp: current, xpToNext: required };
}

module.exports = { ensureSkills, updateStreak, xpForSession, levelFromXp };

const { getSkillGap } = require('./skillGap');
const { getAdapter } = require('../../db/adapters');

function careerReadinessScore(userId) {
  const adapter = getAdapter('users');
  const user = adapter ? adapter.findOne((u) => u._id === userId) : null;
  if (!user) return { score: 0, breakdown: {}, level: 'beginner' };

  const { gap, metCount, totalTarget } = getSkillGap(user);
  const skillScore = totalTarget ? (metCount / totalTarget) * 100 : 0;

  const xp = user.xp || 0;
  const xpScore = Math.min(100, (xp / 2000) * 100);

  const level = user.level || 1;
  const levelScore = Math.min(100, level * 10);

  const streak = user.streak || 0;
  const consistencyScore = Math.min(100, streak * 5);

  const badges = (user.badges || []).length;
  const badgeScore = Math.min(100, badges * 15);

  const weights = { skill: 0.4, xp: 0.2, level: 0.2, consistency: 0.1, badge: 0.1 };
  const total =
    skillScore * weights.skill +
    xpScore * weights.xp +
    levelScore * weights.level +
    consistencyScore * weights.consistency +
    badgeScore * weights.badge;

  const score = Math.round(Math.min(100, total));
  const levelLabel = score >= 80 ? 'ready' : score >= 60 ? 'developing' : score >= 40 ? 'building' : 'beginner';

  return {
    score,
    level: levelLabel,
    breakdown: {
      skillScore: Math.round(skillScore),
      xpScore: Math.round(xpScore),
      levelScore: Math.round(levelScore),
      consistencyScore: Math.round(consistencyScore),
      badgeScore: Math.round(badgeScore),
    },
    metSkills: metCount,
    totalSkills: totalTarget,
  };
}

module.exports = { careerReadinessScore };

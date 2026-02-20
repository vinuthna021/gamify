const { getSkillGap } = require('./skillGap');
const { getAdapter } = require('../../db/adapters');

function resumeReadySkillSummary(userId) {
  const adapter = getAdapter('users');
  const user = adapter ? adapter.findOne((u) => u._id === userId) : null;
  if (!user) return { summary: '', skills: [], highlights: [] };

  const skills = (user.skills || []).filter((s) => (s.score || 0) >= 60);
  const sorted = [...skills].sort((a, b) => (b.score || 0) - (a.score || 0));

  const skillList = sorted.map((s) => ({
    name: s.tag,
    level: (s.score || 0) >= 85 ? 'Expert' : (s.score || 0) >= 70 ? 'Proficient' : 'Familiar',
    score: s.score,
  }));

  const highlights = [];
  if (user.level >= 3) highlights.push(`Level ${user.level} learner with ${user.xp || 0} XP`);
  if ((user.badges || []).length > 0) highlights.push(`${user.badges.length} achievement badge(s)`);
  if ((user.streak || 0) >= 3) highlights.push(`${user.streak}-day learning streak`);

  const summary =
    skillList.length > 0
      ? `Technical skills: ${skillList.slice(0, 8).map((s) => `${s.name} (${s.level})`).join(', ')}. ` +
        (highlights.length ? `Highlights: ${highlights.join('. ')}.` : '')
      : 'Complete more skill-based games to build your resume summary.';

  return {
    summary,
    skills: skillList,
    highlights,
    userName: user.name,
  };
}

module.exports = { resumeReadySkillSummary };

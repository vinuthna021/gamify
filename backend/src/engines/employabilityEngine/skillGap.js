const { getAdapter } = require('../../db/adapters');

const TARGET_SKILLS = [
  'javascript', 'python', 'data structures', 'algorithms', 'sql', 'machine learning',
  'react', 'node', 'communication', 'problem solving', 'system design', 'dbms',
  'oop', 'git', 'rest api', 'data science', 'statistics', 'nlp', 'computer vision',
];

function getSkillGap(user) {
  const skills = (user.skills || []).reduce((acc, s) => {
    acc[s.tag?.toLowerCase()] = s.score || 0;
    return acc;
  }, {});

  const gap = TARGET_SKILLS.map((tag) => {
    const score = skills[tag] ?? 0;
    return {
      skill: tag,
      currentScore: score,
      targetScore: 80,
      gap: Math.max(0, 80 - score),
      status: score >= 80 ? 'met' : score >= 50 ? 'improving' : 'needs_work',
    };
  });

  return {
    gap,
    metCount: gap.filter((g) => g.status === 'met').length,
    totalTarget: TARGET_SKILLS.length,
    needsWork: gap.filter((g) => g.status === 'needs_work').map((g) => g.skill),
  };
}

module.exports = { getSkillGap, TARGET_SKILLS };

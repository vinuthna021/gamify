const { getSkillGap } = require('./skillGap');
const { getAdapter } = require('../../db/adapters');

const MOCK_INTERNSHIPS = [
  { id: 'i1', title: 'Full Stack Developer Intern', skills: ['javascript', 'react', 'node', 'sql'], minScore: 60 },
  { id: 'i2', title: 'Data Science Intern', skills: ['python', 'machine learning', 'data science', 'statistics'], minScore: 65 },
  { id: 'i3', title: 'ML Engineer Intern', skills: ['machine learning', 'python', 'algorithms', 'nlp'], minScore: 70 },
  { id: 'i4', title: 'Backend Developer Intern', skills: ['node', 'sql', 'rest api', 'dbms'], minScore: 55 },
  { id: 'i5', title: 'Frontend Developer Intern', skills: ['javascript', 'react', 'communication'], minScore: 50 },
];

function matchScore(userSkillsMap, requiredSkills, minScore) {
  if (!requiredSkills.length) return 0;
  let total = 0;
  let count = 0;
  requiredSkills.forEach((s) => {
    const score = userSkillsMap[s] ?? 0;
    total += score;
    count++;
  });
  const avg = count ? total / count : 0;
  return avg >= minScore ? Math.round(avg) : 0;
}

function internshipMatch(userId) {
  const adapter = getAdapter('users');
  const user = adapter ? adapter.findOne((u) => u._id === userId) : null;
  if (!user) return { matches: [], reason: 'User not found' };

  const skillsMap = (user.skills || []).reduce((acc, s) => {
    acc[s.tag?.toLowerCase()] = s.score || 0;
    return acc;
  }, {});

  const matches = MOCK_INTERNSHIPS.map((job) => {
    const required = job.skills.map((s) => s.toLowerCase());
    const score = matchScore(skillsMap, required, job.minScore);
    return {
      ...job,
      matchScore: score,
      matched: score >= job.minScore,
      missingSkills: required.filter((s) => (skillsMap[s] || 0) < job.minScore),
    };
  }).filter((m) => m.matchScore > 0);

  matches.sort((a, b) => b.matchScore - a.matchScore);

  return {
    matches: matches.slice(0, 10),
    totalOpportunities: MOCK_INTERNSHIPS.length,
  };
}

module.exports = { internshipMatch, MOCK_INTERNSHIPS };

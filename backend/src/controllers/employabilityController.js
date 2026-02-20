const { getSkillGap } = require('../engines/employabilityEngine/skillGap');
const { careerReadinessScore } = require('../engines/employabilityEngine/careerScore');
const { resumeReadySkillSummary } = require('../engines/employabilityEngine/resumeSummary');
const { internshipMatch } = require('../engines/employabilityEngine/internshipMatch');

async function skillGap(req, res) {
  try {
    const adapter = require('../db/adapters').getAdapter('users');
    const user = adapter ? adapter.findOne((u) => u._id === req.userId) : null;
    if (!user) return res.status(404).json({ error: 'User not found' });
    const gap = getSkillGap(user);
    res.json(gap);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Skill gap failed' });
  }
}

async function careerScore(req, res) {
  try {
    const result = careerReadinessScore(req.userId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Career score failed' });
  }
}

async function resumeSummary(req, res) {
  try {
    const result = resumeReadySkillSummary(req.userId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Resume summary failed' });
  }
}

async function internshipMatches(req, res) {
  try {
    const result = internshipMatch(req.userId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Internship match failed' });
  }
}

module.exports = { skillGap, careerScore, resumeSummary, internshipMatches };

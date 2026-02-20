const { recommendNext, getLearningPath } = require('../engines/intelligenceEngine/recommender');

async function getRecommendations(req, res) {
  try {
    const result = await recommendNext(req.userId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Recommendations failed' });
  }
}

async function getPath(req, res) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 5, 20);
    const result = await getLearningPath(req.userId, limit);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Learning path failed' });
  }
}

module.exports = { getRecommendations, getPath };

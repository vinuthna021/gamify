const { getAdapter } = require('../db/adapters');
const jsonStorage = require('../db/jsonStorage');
const path = require('path');

async function listUsers(req, res) {
  try {
    const adapter = getAdapter('users');
    const users = adapter ? adapter.read() : [];
    const safe = users.map((u) => {
      const { password, ...rest } = u;
      return rest;
    });
    res.json(safe);
  } catch (err) {
    res.status(500).json({ error: err.message || 'List users failed' });
  }
}

async function createGame(req, res) {
  try {
    const { gameId, title, description, gameType, difficulty, skillTags, timeLimitSeconds, maxScore, content } = req.body;
    if (!gameId || !title || !gameType || !content) {
      return res.status(400).json({ error: 'gameId, title, gameType, content required' });
    }
    const adapter = getAdapter('gameDefinitions');
    if (!adapter) return res.status(503).json({ error: 'Storage not available' });
    const existing = adapter.findOne((g) => g.gameId === gameId);
    if (existing) return res.status(400).json({ error: 'Game ID already exists' });
    const game = adapter.insert({
      gameId,
      title,
      description: description || '',
      gameType,
      difficulty: difficulty || 'medium',
      skillTags: skillTags || [],
      timeLimitSeconds: timeLimitSeconds || null,
      maxScore: maxScore ?? 100,
      content,
      active: true,
    });
    res.status(201).json(game);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Create game failed' });
  }
}

async function uploadGameJson(req, res) {
  try {
    const games = req.body;
    const list = Array.isArray(games) ? games : [games];
    const adapter = getAdapter('gameDefinitions');
    if (!adapter) return res.status(503).json({ error: 'Storage not available' });
    const inserted = [];
    for (const g of list) {
      const gameId = g.gameId || g.id;
      if (!gameId) continue;
      const existing = adapter.findOne((x) => x.gameId === gameId);
      if (existing) continue;
      const game = adapter.insert({
        gameId,
        title: g.title || gameId,
        description: g.description || '',
        gameType: g.gameType || 'quiz',
        difficulty: g.difficulty || 'medium',
        skillTags: g.skillTags || [],
        timeLimitSeconds: g.timeLimitSeconds || null,
        maxScore: g.maxScore ?? 100,
        content: g.content || g,
        active: g.active !== false,
      });
      inserted.push(game);
    }
    res.status(201).json({ count: inserted.length, games: inserted });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Upload failed' });
  }
}

module.exports = { listUsers, createGame, uploadGameJson };

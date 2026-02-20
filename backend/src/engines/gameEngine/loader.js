const fs = require('fs');
const path = require('path');
const { getAdapter } = require('../../db/adapters');
const config = require('../../config');

const GAMES_JSON_DIR = path.join(__dirname, '../../../data/games');

function loadFromFile(gameId) {
  const filePath = path.join(GAMES_JSON_DIR, `${gameId}.json`);
  if (fs.existsSync(filePath)) {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  }
  return null;
}

function loadFromDb(gameId) {
  if (!config.useJsonStorage) {
    const { GameDefinition } = require('../../models/GameDefinition');
    return GameDefinition.findOne({ gameId }).then((g) => g?.toObject() || null);
  }
  const adapter = getAdapter('gameDefinitions');
  if (adapter) {
    const def = adapter.findOne((g) => g.gameId === gameId);
    if (def) return Promise.resolve(def);
  }
  const fromFile = loadFromFile(gameId);
  return Promise.resolve(fromFile);
}

function listGames() {
  const adapter = getAdapter('gameDefinitions');
  let fromDb = [];
  if (adapter) {
    fromDb = adapter.read().filter((g) => g.active !== false);
  }
  const fromFiles = [];
  if (fs.existsSync(GAMES_JSON_DIR)) {
    const files = fs.readdirSync(GAMES_JSON_DIR).filter((f) => f.endsWith('.json'));
    files.forEach((f) => {
      try {
        const raw = fs.readFileSync(path.join(GAMES_JSON_DIR, f), 'utf8');
        fromFiles.push(JSON.parse(raw));
      } catch (_) {}
    });
  }
  const seen = new Set(fromDb.map((g) => g.gameId));
  fromFiles.forEach((g) => {
    if (g.gameId && !seen.has(g.gameId)) {
      seen.add(g.gameId);
      fromDb.push(g);
    }
  });
  return Promise.resolve(fromDb);
}

module.exports = { loadFromFile, loadFromDb, listGames, GAMES_JSON_DIR };

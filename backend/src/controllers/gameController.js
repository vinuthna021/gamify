const { loadFromDb, listGames } = require('../engines/gameEngine/loader');
const { runGame } = require('../engines/gameEngine/runner');
const { getAdapter } = require('../db/adapters');
const { ensureSkills, updateStreak, xpForSession, levelFromXp } = require('../engines/intelligenceEngine/tracker');

async function getGames(req, res) {
  try {
    const games = await listGames();
    res.json(games);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to list games' });
  }
}

async function getGameById(req, res) {
  try {
    const { gameId } = req.params;
    const game = await loadFromDb(gameId);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load game' });
  }
}

async function submitGame(req, res) {
  try {
    const userId = req.userId;
    const { gameId, gameType, answers, timeSpentSeconds, ...payload } = req.body;
    if (!gameId || !gameType) return res.status(400).json({ error: 'gameId and gameType required' });

    const result = await runGame(gameId, gameType, { answers, ...payload }, timeSpentSeconds || 0);
    if (result.error) return res.status(400).json(result);

    const game = await loadFromDb(gameId);
    const difficulty = game?.difficulty || 'medium';
    const xpGained = xpForSession(result.score, result.maxScore, difficulty, true);
    const levelInfo = levelFromXp((req.userDoc?.xp || 0) + xpGained);

    const usersAdapter = getAdapter('users');
    const sessionsAdapter = getAdapter('gameSessions');
    if (usersAdapter) {
      const user = usersAdapter.findOne((u) => u._id === userId);
      if (user) {
        const newSkills = ensureSkills(
          user,
          game?.skillTags || result.skillTags || [],
          result.accuracy,
          result.timeSpentSeconds,
          1
        );
        const { streak, lastActiveDate } = updateStreak(user);
        usersAdapter.update(user._id, {
          xp: (user.xp || 0) + xpGained,
          level: levelInfo.level,
          skills: newSkills,
          streak,
          lastActiveDate,
          badges: user.badges || [],
        });
      }
    }
    if (sessionsAdapter) {
      sessionsAdapter.insert({
        userId,
        gameId,
        gameType,
        score: result.score,
        maxScore: result.maxScore,
        timeSpentSeconds: result.timeSpentSeconds,
        timeLimitSeconds: result.timeLimitSeconds,
        accuracy: result.accuracy,
        attempts: 1,
        completed: true,
        skillTags: game?.skillTags || [],
        difficulty,
      });
    }

    res.json({
      ...result,
      xpGained,
      newLevel: levelInfo.level,
      message: 'Game submitted successfully',
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Submit failed' });
  }
}

module.exports = { getGames, getGameById, submitGame };

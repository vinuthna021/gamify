const express = require('express');
const { getGames, getGameById, submitGame } = require('../controllers/gameController');
const { auth } = require('../middleware/auth');
const { attachUser } = require('../middleware/auth');

const router = express.Router();
router.get('/', getGames);
router.get('/:gameId', getGameById);
router.post('/submit', auth, attachUser, submitGame);

module.exports = router;

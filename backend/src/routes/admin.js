const express = require('express');
const { listUsers, createGame, uploadGameJson } = require('../controllers/adminController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(auth);
router.use(requireRole('admin'));

router.get('/users', listUsers);
router.post('/games', createGame);
router.post('/games/upload-json', uploadGameJson);

module.exports = router;

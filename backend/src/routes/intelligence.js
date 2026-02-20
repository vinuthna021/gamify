const express = require('express');
const { getRecommendations, getPath } = require('../controllers/intelligenceController');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.get('/recommend', auth, getRecommendations);
router.get('/learning-path', auth, getPath);

module.exports = router;

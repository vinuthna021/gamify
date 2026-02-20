const express = require('express');
const { getStudentAnalytics, getAdminAnalytics, getLeaderboard } = require('../controllers/analyticsController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.get('/student', auth, getStudentAnalytics);
router.get('/leaderboard', getLeaderboard);
router.get('/admin', auth, requireRole('admin'), getAdminAnalytics);

module.exports = router;

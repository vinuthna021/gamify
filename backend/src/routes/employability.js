const express = require('express');
const { skillGap, careerScore, resumeSummary, internshipMatches } = require('../controllers/employabilityController');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.get('/skill-gap', auth, skillGap);
router.get('/career-score', auth, careerScore);
router.get('/resume-summary', auth, resumeSummary);
router.get('/internship-match', auth, internshipMatches);

module.exports = router;

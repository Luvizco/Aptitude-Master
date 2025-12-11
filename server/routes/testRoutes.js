const express = require('express');
const { submitTest, getHistory, getTestById } = require('../controllers/testController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/submit', protect, submitTest);
router.get('/history', protect, getHistory);
router.get('/:id', protect, getTestById);

module.exports = router;

const express = require('express');
const { getQuestions, createQuestion } = require('../controllers/questionController');
const { uploadQuestions } = require('../controllers/uploadController');
const { protect, admin } = require('../middleware/authMiddleware');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const router = express.Router();

router.route('/').get(protect, getQuestions).post(protect, admin, createQuestion);
router.post('/upload', protect, admin, upload.single('file'), uploadQuestions);

module.exports = router;

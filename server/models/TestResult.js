const mongoose = require('mongoose');

const testResultSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: true },
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    correctAnswers: { type: Number, required: true },
    wrongAnswers: { type: Number, required: true },
    skipped: { type: Number, required: true },
    accuracy: { type: Number, required: true }, // Percentage
    timeTaken: { type: Number, required: true }, // Total seconds
}, { timestamps: true });

const TestResult = mongoose.model('TestResult', testResultSchema);
module.exports = TestResult;

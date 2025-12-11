const termTestResult = require('../models/TestResult'); // Typo in variable name but file path is correct
const TestResult = require('../models/TestResult');
const Question = require('../models/Question');

const submitTest = async (req, res) => {
    const { answers, category } = req.body; // answers: { [questionId]: selectedOptionIndex }
    /*
      answers format: { "65df...": 0, "65df...": 2, ... }
    */

    try {
        const questionIds = Object.keys(answers);
        const questions = await Question.find({ _id: { $in: questionIds } });

        let score = 0;
        let correct = 0;
        let wrong = 0;
        let skipped = 0; // Need to track total questions vs answered

        // We assume the frontend sends all attempted questions. 
        // If we want to track unattempted from the set, we'd need to know the detailed session.
        // For MVP, we calculate based on submitted answers. 
        // Actually, "answers" should logically include all questions served or we just process what's sent.

        questions.forEach(q => {
            const selected = answers[q._id];
            if (selected === undefined || selected === null) {
                skipped++;
            } else if (Number(selected) === q.correctOption) {
                score += 4;
                correct++;
            } else {
                score -= 1;
                wrong++;
            }
        });

        const totalQuestions = questions.length;
        // Recalculate skipped if necessary (e.g. if answers keys are only for attempted)
        // But assuming answers contains keys for all displayed questions is safer if frontend handles it.
        // Let's assume frontend sends { questionId: optionIndex (or null if skipped) }

        // Logic fix: Iterate through answers keys to find questions. 
        // If the DB only returns what was found, ensure we handle missing questions (shouldn't happen).

        const accuracy = totalQuestions > 0 ? (correct / totalQuestions) * 100 : 0;

        const testResult = new TestResult({
            user: req.user._id,
            category,
            score,
            totalQuestions,
            correctAnswers: correct,
            wrongAnswers: wrong,
            skipped: totalQuestions - (correct + wrong),
            accuracy,
            timeTaken: req.body.timeTaken || 0
        });

        const createdResult = await testResult.save();
        res.status(201).json(createdResult);

    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

const getHistory = async (req, res) => {
    try {
        const history = await TestResult.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(history);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

const getTestById = async (req, res) => {
    try {
        const result = await TestResult.findById(req.params.id);
        if (result) {
            if (result.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
                return res.status(401).json({ message: 'Not authorized' });
            }
            res.json(result);
        } else {
            res.status(404).json({ message: 'Result not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { submitTest, getHistory, getTestById };

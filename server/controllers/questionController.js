const Question = require('../models/Question');

const getQuestions = async (req, res) => {
    const { category, limit } = req.query;
    try {
        const query = category ? { category } : {};
        const count = Number(limit) || 20;

        // aggregated random sample
        const questions = await Question.aggregate([
            { $match: query },
            { $sample: { size: count } }
        ]);

        res.json(questions);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

const createQuestion = async (req, res) => {
    const { text, options, correctOption, category, difficulty, timeLimit } = req.body;

    try {
        const question = new Question({
            text,
            options,
            correctOption,
            category,
            difficulty,
            timeLimit
        });

        const createdQuestion = await question.save();
        res.status(201).json(createdQuestion);
    } catch (error) {
        res.status(400).json({ message: 'Invalid question data' });
    }
};

module.exports = { getQuestions, createQuestion };

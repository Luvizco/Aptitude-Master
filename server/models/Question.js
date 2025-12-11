const mongoose = require('mongoose');

const questionSchema = mongoose.Schema({
    text: { type: String, required: true },
    options: [{ type: String, required: true }], // Array of 4 options
    correctOption: { type: Number, required: true }, // Index 0-3
    category: { type: String, required: true }, // e.g., 'Quantitative', 'Logical'
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
}, { timestamps: true });

const Question = mongoose.model('Question', questionSchema);
module.exports = Question;

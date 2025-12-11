const mongoose = require('mongoose');
const Question = require('./models/Question');
require('dotenv').config();

(async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const recent = await Question.find()
            .sort({ createdAt: -1 })
            .limit(5);

        console.log('Most recent 5 questions:');
        recent.forEach((q, i) => {
            console.log(`\n${i + 1}. ${q.text.substring(0, 70)}...`);
            console.log(`   Category: ${q.category}`);
            console.log(`   Correct: Option ${q.correctOption + 1} = "${q.options[q.correctOption]}"`);
            console.log(`   Created: ${q.createdAt}`);
        });

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err.message);
    }
    process.exit(0);
})();

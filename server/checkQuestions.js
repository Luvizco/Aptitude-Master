const mongoose = require('mongoose');
const Question = require('./models/Question');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('Connected to MongoDB');

        const count = await Question.countDocuments();
        console.log('Total questions in database:', count);

        const questions = await Question.find().limit(10);
        console.log('\nSample questions:');
        questions.forEach((q, i) => {
            console.log(`\n${i + 1}. ${q.text}`);
            console.log(`   Category: ${q.category}`);
            console.log(`   Options: ${q.options}`);
            console.log(`   Correct: ${q.correctOption}`);
        });

        // Check by category
        const quantitative = await Question.countDocuments({ category: 'quantitative' });
        const logical = await Question.countDocuments({ category: 'logical' });
        const verbal = await Question.countDocuments({ category: 'verbal' });

        console.log('\n\nQuestions by category:');
        console.log(`Quantitative: ${quantitative}`);
        console.log(`Logical: ${logical}`);
        console.log(`Verbal: ${verbal}`);

        process.exit(0);
    })
    .catch(err => {
        console.error('Error:', err);
        process.exit(1);
    });

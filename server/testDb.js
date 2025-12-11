// Simple test to check MongoDB connection and count
const mongoose = require('mongoose');
require('dotenv').config();

console.log('Connecting to MongoDB...');
console.log('URI:', process.env.MONGO_URI);

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB');

        const Question = require('./models/Question');

        Question.countDocuments()
            .then(count => {
                console.log('Total questions in database:', count);
                return Question.countDocuments({ category: 'quantitative' });
            })
            .then(count => {
                console.log('Quantitative questions:', count);
                return Question.countDocuments({ category: 'logical' });
            })
            .then(count => {
                console.log('Logical questions:', count);
                return Question.countDocuments({ category: 'verbal' });
            })
            .then(count => {
                console.log('Verbal questions:', count);

                // Get a sample question
                return Question.findOne();
            })
            .then(sample => {
                if (sample) {
                    console.log('\nSample question:');
                    console.log('Text:', sample.text.substring(0, 60) + '...');
                    console.log('Category:', sample.category);
                    console.log('Options:', sample.options);
                    console.log('Correct:', sample.correctOption);
                }
                mongoose.disconnect();
                process.exit(0);
            })
            .catch(err => {
                console.error('❌ Database error:', err.message);
                mongoose.disconnect();
                process.exit(1);
            });
    })
    .catch(err => {
        console.error('❌ Connection error:', err.message);
        process.exit(1);
    });

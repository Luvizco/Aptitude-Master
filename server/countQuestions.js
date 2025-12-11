const mongoose = require('mongoose');
const Question = require('./models/Question');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        const count = await Question.countDocuments();
        console.log('Total questions:', count);

        const quantitative = await Question.countDocuments({ category: 'quantitative' });
        const logical = await Question.countDocuments({ category: 'logical' });
        const verbal = await Question.countDocuments({ category: 'verbal' });

        console.log('By category:');
        console.log('  Quantitative:', quantitative);
        console.log('  Logical:', logical);
        console.log('  Verbal:', verbal);

        process.exit(0);
    })
    .catch(err => {
        console.error('Error:', err.message);
        process.exit(1);
    });

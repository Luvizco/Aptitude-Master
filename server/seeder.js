const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Question = require('./models/Question');
const bcrypt = require('bcryptjs');

dotenv.config();

const questions = [
    {
        text: 'What is 15% of 80?',
        options: ['12', '10', '15', '8'],
        correctOption: 0,
        category: 'quantitative',
        difficulty: 'easy',
        timeLimit: 30
    },
    {
        text: 'If A is the brother of B; B is the sister of C; and C is the father of D, how is D related to A?',
        options: ['Brother', 'Sister', 'Nephew', 'Cannot be determined'],
        correctOption: 3,
        category: 'logical',
        difficulty: 'medium',
        timeLimit: 45
    },
    {
        text: 'Synonym of "Ephemeral"',
        options: ['Lasting', 'Short-lived', 'Beautiful', 'Scary'],
        correctOption: 1,
        category: 'verbal',
        difficulty: 'hard',
        timeLimit: 20
    },
    {
        text: 'A train 240 m long passes a pole in 24 seconds. How long will it take to pass a platform 650 m long?',
        options: ['65 sec', '89 sec', '100 sec', '150 sec'],
        correctOption: 1,
        category: 'quantitative',
        difficulty: 'medium',
        timeLimit: 60
    }
];

const importData = async () => {
    try {
        await connectDB();

        await Question.deleteMany();
        await User.deleteMany();

        const adminUser = await User.create({
            name: 'Admin User',
            email: 'admin@example.com',
            password: '123456',
            role: 'admin'
        });

        console.log('Admin User Created: admin@example.com / 123456');

        await Question.insertMany(questions);
        console.log('Questions Imported!');

        process.exit();
    } catch (error) {
        console.error(`Error: ${error}`);
        process.exit(1);
    }
};

importData();

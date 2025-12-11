const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const connect = async () => {
    try {
        console.log('Connecting to:', process.env.MONGO_URI);
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected successfully!');
        process.exit();
    } catch (error) {
        console.error('Connection failed:', error);
        process.exit(1);
    }
};

connect();

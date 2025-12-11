const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

const uploadTest = async () => {
    try {
        const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
            email: 'admin@example.com',
            password: '123456'
        });
        const token = loginRes.data.token;
        console.log('Logged in.');

        const form = new FormData();
        form.append('file', fs.createReadStream('sample_semicolon.csv'));
        form.append('category', 'logical');
        form.append('difficulty', 'hard');

        const uploadRes = await axios.post('http://localhost:5000/api/questions/upload', form, {
            headers: {
                ...form.getHeaders(),
                Authorization: `Bearer ${token}`
            }
        });

        console.log('Upload Result:', uploadRes.data);

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
};

uploadTest();

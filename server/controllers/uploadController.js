const Question = require('../models/Question');
const csv = require('csv-parser');
const fs = require('fs');

const uploadQuestions = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Get category and difficulty from form data
        const defaultCategory = req.body.category || 'quantitative';
        const defaultDifficulty = req.body.difficulty || 'medium';

        const questions = [];
        const errors = [];

        // Read the first line to detect delimiter
        const fileContent = fs.readFileSync(req.file.path, 'utf-8');
        const firstLine = fileContent.split('\n')[0];
        const delimiter = firstLine.includes(';') ? ';' : ',';

        console.log(`Detected delimiter: "${delimiter}"`);
        console.log(`Using category: ${defaultCategory}, difficulty: ${defaultDifficulty}`);

        let isFirstRow = true;

        fs.createReadStream(req.file.path)
            .pipe(csv({ separator: delimiter }))
            .on('data', (row) => {
                // Debug first row to see actual column names
                if (isFirstRow) {
                    console.log('\n=== First Row Debug ===');
                    console.log('Column names:', Object.keys(row));
                    console.log('Row data:', JSON.stringify(row, null, 2));
                    isFirstRow = false;
                }

                try {
                    // Support multiple CSV formats:
                    // Format 1: text, option1, option2, option3, option4, correctOption, category, difficulty
                    // Format 2: Question, Option A, Option B, Option C, Option D, Answer

                    let questionText, options, correctOptionIndex, category, difficulty;

                    // Detect format based on column names
                    if (row.text || row.Text) {
                        // Format 1: Standard format
                        questionText = row.text || row.Text;
                        options = [
                            row.option1 || row.Option1,
                            row.option2 || row.Option2,
                            row.option3 || row.Option3,
                            row.option4 || row.Option4
                        ];
                        correctOptionIndex = parseInt(row.correctOption || row.CorrectOption) - 1;
                        category = (row.category || row.Category || defaultCategory).toLowerCase();
                        difficulty = (row.difficulty || row.Difficulty || defaultDifficulty).toLowerCase();
                    } else if (row.Question || row.question) {
                        // Format 2: Question/Option A/Option B/Option C/Option D/Answer format
                        questionText = row.Question || row.question;

                        // Normalize text - trim, remove extra whitespace, and handle special characters
                        const normalizeText = (text) => {
                            if (!text) return '';
                            return text.toString()
                                .trim()
                                .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
                                .replace(/[\u200B-\u200D\uFEFF]/g, '');  // Remove zero-width characters
                        };

                        // Get and normalize options
                        const rawOptions = [
                            row['Option A'] || row['option a'],
                            row['Option B'] || row['option b'],
                            row['Option C'] || row['option c'],
                            row['Option D'] || row['option d']
                        ];
                        options = rawOptions.map(normalizeText);

                        // Get and normalize answer
                        const answer = normalizeText(row.Answer || row.answer);

                        // Check if answer is a letter (A, B, C, D)
                        const letterMatch = answer.match(/^([A-Da-d])$/);
                        if (letterMatch) {
                            // Convert letter to index: A=0, B=1, C=2, D=3
                            const letter = letterMatch[1].toUpperCase();
                            correctOptionIndex = letter.charCodeAt(0) - 'A'.charCodeAt(0);
                            console.log(`Letter answer detected: ${letter} -> index ${correctOptionIndex}`);
                        } else {
                            // Try exact match first
                            correctOptionIndex = options.findIndex(opt => opt === answer);

                            if (correctOptionIndex === -1 && answer) {
                                // Try case-insensitive match
                                correctOptionIndex = options.findIndex(opt =>
                                    opt && opt.toLowerCase() === answer.toLowerCase()
                                );
                            }

                            if (correctOptionIndex === -1 && answer) {
                                // Try partial match (for cases where answer might be abbreviated)
                                correctOptionIndex = options.findIndex(opt =>
                                    opt && (
                                        opt.toLowerCase().includes(answer.toLowerCase()) ||
                                        answer.toLowerCase().includes(opt.toLowerCase())
                                    )
                                );
                            }
                        }

                        // Debug logging for failed matches
                        if (correctOptionIndex === -1) {
                            console.log('\n=== Failed to match answer ===');
                            console.log('Question:', questionText.substring(0, 60) + '...');
                            console.log('Answer from CSV:', JSON.stringify(answer));
                            console.log('Answer length:', answer.length);
                            console.log('Options:', options.map((o, i) => `[${i}] ${JSON.stringify(o)} (len: ${o.length})`));
                            console.log('Raw options:', rawOptions.map((o, i) => `[${i}] ${JSON.stringify(o)}`));
                        }

                        category = (row.category || row.Category || defaultCategory).toLowerCase();
                        difficulty = (row.difficulty || row.Difficulty || defaultDifficulty).toLowerCase();
                    } else {
                        errors.push(`Skipped row - unrecognized format: ${JSON.stringify(row)}`);
                        return;
                    }

                    // Validate required fields
                    if (!questionText || !questionText.trim()) {
                        errors.push(`Skipped row - missing question text`);
                        return;
                    }

                    if (options.some(opt => !opt || !opt.trim())) {
                        errors.push(`Skipped row - missing options for: ${questionText.substring(0, 50)}...`);
                        return;
                    }

                    if (correctOptionIndex < 0 || correctOptionIndex > 3) {
                        errors.push(`Skipped row - invalid correct option (${correctOptionIndex}) for: ${questionText.substring(0, 50)}...`);
                        return;
                    }

                    questions.push({
                        text: questionText.trim(),
                        options: options.map(opt => opt.trim()),
                        correctOption: correctOptionIndex,
                        category: category,
                        difficulty: difficulty
                    });
                } catch (err) {
                    errors.push(`Error processing row: ${err.message}`);
                }
            })
            .on('end', async () => {
                try {
                    if (questions.length === 0) {
                        fs.unlinkSync(req.file.path);
                        return res.status(400).json({
                            message: 'No valid questions found in CSV',
                            errors: errors
                        });
                    }

                    await Question.insertMany(questions);

                    // Clean up uploaded file
                    fs.unlinkSync(req.file.path);

                    const response = {
                        message: `${questions.length} questions uploaded successfully`,
                        count: questions.length
                    };

                    if (errors.length > 0) {
                        response.warnings = errors;
                    }

                    console.log(`Successfully uploaded ${questions.length} questions`);
                    res.status(201).json(response);
                } catch (error) {
                    console.error('Database error:', error);
                    fs.unlinkSync(req.file.path);
                    res.status(500).json({
                        message: 'Error saving questions to database',
                        error: error.message
                    });
                }
            })
            .on('error', (error) => {
                console.error('CSV parsing error:', error);
                fs.unlinkSync(req.file.path);
                res.status(500).json({
                    message: 'Error parsing CSV file',
                    error: error.message
                });
            });

    } catch (error) {
        console.error('Upload error:', error);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { uploadQuestions };

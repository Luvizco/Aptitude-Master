const fs = require('fs');
const csv = require('csv-parser');

// Get CSV file path from command line argument
const csvFilePath = process.argv[2];

if (!csvFilePath) {
    console.log('Usage: node analyzeCsv.js <path-to-csv-file>');
    process.exit(1);
}

if (!fs.existsSync(csvFilePath)) {
    console.log('Error: File not found:', csvFilePath);
    process.exit(1);
}

console.log('Analyzing CSV file:', csvFilePath);
console.log('='.repeat(80));

// Read first line to detect delimiter
const fileContent = fs.readFileSync(csvFilePath, 'utf-8');
const firstLine = fileContent.split('\n')[0];
const delimiter = firstLine.includes(';') ? ';' : ',';

console.log('\nDelimiter detected:', delimiter === ';' ? 'Semicolon (;)' : 'Comma (,)');
console.log('First line (headers):', firstLine);
console.log('='.repeat(80));

let rowCount = 0;
let matchedCount = 0;
let unmatchedCount = 0;

fs.createReadStream(csvFilePath)
    .pipe(csv({ separator: delimiter }))
    .on('data', (row) => {
        rowCount++;

        // Normalize text
        const normalizeText = (text) => {
            if (!text) return '';
            return text.toString()
                .trim()
                .replace(/\s+/g, ' ')
                .replace(/[\u200B-\u200D\uFEFF]/g, '');
        };

        // Check which format
        let questionText, options, answer;

        if (row.Question || row.question) {
            questionText = row.Question || row.question;
            const rawOptions = [
                row['Option A'] || row['option a'],
                row['Option B'] || row['option b'],
                row['Option C'] || row['option c'],
                row['Option D'] || row['option d']
            ];
            options = rawOptions.map(normalizeText);
            answer = normalizeText(row.Answer || row.answer);

            // Try to find match
            let matchIndex = options.findIndex(opt => opt === answer);

            if (matchIndex === -1) {
                matchIndex = options.findIndex(opt =>
                    opt && opt.toLowerCase() === answer.toLowerCase()
                );
            }

            if (matchIndex === -1) {
                matchIndex = options.findIndex(opt =>
                    opt && (
                        opt.toLowerCase().includes(answer.toLowerCase()) ||
                        answer.toLowerCase().includes(opt.toLowerCase())
                    )
                );
            }

            if (matchIndex !== -1) {
                matchedCount++;
                if (rowCount <= 3) {
                    console.log(`\n✅ Row ${rowCount}: MATCHED (Option ${matchIndex + 1})`);
                    console.log(`   Question: ${questionText.substring(0, 60)}...`);
                    console.log(`   Answer: "${answer}"`);
                    console.log(`   Matched with Option ${String.fromCharCode(65 + matchIndex)}: "${options[matchIndex]}"`);
                }
            } else {
                unmatchedCount++;
                if (unmatchedCount <= 5) {
                    console.log(`\n❌ Row ${rowCount}: NO MATCH`);
                    console.log(`   Question: ${questionText.substring(0, 60)}...`);
                    console.log(`   Answer: "${answer}" (length: ${answer.length})`);
                    console.log(`   Answer bytes:`, Buffer.from(answer).toString('hex'));
                    console.log(`   Options:`);
                    options.forEach((opt, i) => {
                        console.log(`     [${String.fromCharCode(65 + i)}] "${opt}" (length: ${opt.length})`);
                        console.log(`         bytes:`, Buffer.from(opt).toString('hex'));
                    });
                }
            }
        }
    })
    .on('end', () => {
        console.log('\n' + '='.repeat(80));
        console.log('ANALYSIS COMPLETE');
        console.log('='.repeat(80));
        console.log(`Total rows: ${rowCount}`);
        console.log(`Matched: ${matchedCount} (${((matchedCount / rowCount) * 100).toFixed(1)}%)`);
        console.log(`Unmatched: ${unmatchedCount} (${((unmatchedCount / rowCount) * 100).toFixed(1)}%)`);

        if (unmatchedCount > 5) {
            console.log(`\n(Showing first 5 unmatched rows only)`);
        }

        console.log('\n' + '='.repeat(80));
        process.exit(0);
    })
    .on('error', (error) => {
        console.error('Error reading CSV:', error);
        process.exit(1);
    });

import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AdminPage = () => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        text: '',
        option0: '',
        option1: '',
        option2: '',
        option3: '',
        correctOption: 0,
        category: 'quantitative',
        difficulty: 'medium',
        timeLimit: 30
    });
    const [message, setMessage] = useState('');

    if (user?.role !== 'admin') {
        return <div className="p-10 text-center text-red-600">Access Denied: Admins Only</div>;
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                text: formData.text,
                options: [formData.option0, formData.option1, formData.option2, formData.option3],
                correctOption: Number(formData.correctOption),
                category: formData.category,
                difficulty: formData.difficulty,
                timeLimit: Number(formData.timeLimit)
            };

            await axios.post('/api/questions', payload, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            setMessage('Question added successfully!');
            setFormData({ ...formData, text: '', option0: '', option1: '', option2: '', option3: '' }); // Reset text/options
        } catch (error) {
            setMessage('Error adding question');
            console.error(error);
        }
    };

    const [file, setFile] = useState(null);
    const [uploadConfig, setUploadConfig] = useState({
        category: 'quantitative',
        difficulty: 'medium'
    });

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUploadConfigChange = (e) => {
        setUploadConfig({ ...uploadConfig, [e.target.name]: e.target.value });
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            setMessage('Please select a file');
            return;
        }

        const formDataUpload = new FormData();
        formDataUpload.append('file', file);
        formDataUpload.append('category', uploadConfig.category);
        formDataUpload.append('difficulty', uploadConfig.difficulty);

        try {
            const response = await axios.post('/api/questions/upload', formDataUpload, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${user.token}`
                }
            });

            let successMessage = response.data.message;
            if (response.data.warnings && response.data.warnings.length > 0) {
                successMessage += `\n\nWarnings:\n${response.data.warnings.join('\n')}`;
            }

            setMessage(successMessage);
            setFile(null);
            // Reset file input
            document.querySelector('input[type="file"]').value = '';
        } catch (error) {
            console.error(error);
            const errorMsg = error.response?.data?.message || 'Error uploading CSV';
            const errors = error.response?.data?.errors;

            if (errors && errors.length > 0) {
                setMessage(`${errorMsg}\n\nErrors:\n${errors.join('\n')}`);
            } else {
                setMessage(errorMsg);
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md">
                <h1 className="text-2xl font-bold mb-6 text-gray-800">Admin Panel - Add Question</h1>
                {message && <div className={`p-3 rounded mb-4 whitespace-pre-wrap ${message.includes('Error') || message.includes('error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{message}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">Question Text</label>
                        <textarea
                            name="text"
                            value={formData.text}
                            onChange={handleChange}
                            required
                            className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500"
                            rows="3"
                        ></textarea>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i}>
                                <label className="block text-gray-700 font-medium mb-1">Option {i + 1}</label>
                                <input
                                    type="text"
                                    name={`option${i}`}
                                    value={formData[`option${i}`]}
                                    onChange={handleChange}
                                    required
                                    className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-gray-700 font-medium mb-1">Correct Option</label>
                            <select name="correctOption" value={formData.correctOption} onChange={handleChange} className="w-full p-2 border rounded">
                                <option value={0}>Option 1</option>
                                <option value={1}>Option 2</option>
                                <option value={2}>Option 3</option>
                                <option value={3}>Option 4</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-gray-700 font-medium mb-1">Category</label>
                            <select name="category" value={formData.category} onChange={handleChange} className="w-full p-2 border rounded">
                                <option value="quantitative">Quantitative Aptitude</option>
                                <option value="logical">Logical Reasoning</option>
                                <option value="verbal">Verbal Ability</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-gray-700 font-medium mb-1">Time (sec)</label>
                            <input type="number" name="timeLimit" value={formData.timeLimit} onChange={handleChange} className="w-full p-2 border rounded" min="10" />
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition font-bold">
                        Add Question
                    </button>
                </form>

                <hr className="my-8" />

                <h2 className="text-xl font-bold mb-4 text-gray-800">Bulk Upload (CSV)</h2>
                <form onSubmit={handleUpload} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">Upload CSV File</label>
                        <div className="text-sm text-gray-600 mb-3 p-3 bg-blue-50 rounded border border-blue-200">
                            <p className="font-semibold mb-2">Supported CSV Formats:</p>
                            <p className="mb-1"><strong>Format 1:</strong> Question;Option A;Option B;Option C;Option D;Answer</p>
                            <p className="mb-1"><strong>Format 2:</strong> text,option1,option2,option3,option4,correctOption,category,difficulty</p>
                            <p className="text-xs mt-2 text-gray-500">• Supports both semicolon (;) and comma (,) delimiters</p>
                            <p className="text-xs text-gray-500">• For Format 1: Answer can be the option text OR a letter (A, B, C, D)</p>
                            <p className="text-xs text-gray-500">• For Format 2: correctOption should be 1-4</p>
                        </div>
                        <input
                            type="file"
                            accept=".csv"
                            onChange={handleFileChange}
                            className="w-full p-2 border rounded"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-700 font-medium mb-1">Category (for all rows)</label>
                            <select name="category" value={uploadConfig.category} onChange={handleUploadConfigChange} className="w-full p-2 border rounded">
                                <option value="quantitative">Quantitative Aptitude</option>
                                <option value="logical">Logical Reasoning</option>
                                <option value="verbal">Verbal Ability</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-gray-700 font-medium mb-1">Difficulty (for all rows)</label>
                            <select name="difficulty" value={uploadConfig.difficulty} onChange={handleUploadConfigChange} className="w-full p-2 border rounded">
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition font-bold">
                        Upload CSV
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminPage;

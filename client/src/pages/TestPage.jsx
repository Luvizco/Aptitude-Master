import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import QuestionCard from '../components/QuestionCard';
import { useAuth } from '../context/AuthContext';
import { Clock, AlertCircle } from 'lucide-react';

const TestPage = () => {
    const { category } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState({}); // { questionId: selectedOptionIndex }
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState(30); // Default 30s per question
    const [selectedOption, setSelectedOption] = useState(null);

    const timerRef = useRef(null);

    // Fetch Questions
    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const { data } = await axios.get(`/api/questions?category=${category}&limit=30`);
                setQuestions(data);
                setLoading(false);
                setTimeLeft(30 * 60); // 30 minutes in seconds for the whole test
            } catch (error) {
                console.error("Failed to fetch questions", error);
                setLoading(false);
            }
        };
        fetchQuestions();
    }, [category]);

    // Global Timer Logic
    useEffect(() => {
        if (loading || questions.length === 0) return;

        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    submitTest(answers); // Auto submit on global timeout
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, [loading, questions]); // Run once when questions load


    // Reset/Restore selection on question change
    useEffect(() => {
        if (questions.length > 0) {
            setSelectedOption(answers[questions[currentIndex]._id] ?? null);
        }
    }, [currentIndex, questions, answers]);

    const handleOptionSelect = (index) => {
        setSelectedOption(index);
    };

    const handleNext = (auto = false) => {
        // Save answer
        const currentQ = questions[currentIndex];
        const newAnswers = { ...answers };
        if (selectedOption !== null && selectedOption !== undefined) {
            newAnswers[currentQ._id] = selectedOption;
        }
        setAnswers(newAnswers);

        if (currentIndex < questions.length - 1 && !auto) {
            setCurrentIndex(prev => prev + 1);
        } else if (auto) {
            // If auto (timer ended), we submit. But here auto is called by per-question timer which is gone.
            // So this param might be redundant now, but let's keep logic clean.
            // If manual next on last question, submit.
            if (currentIndex === questions.length - 1) {
                submitTest(newAnswers);
            } else {
                setCurrentIndex(prev => prev + 1);
            }
        } else {
            submitTest(newAnswers);
        }
    };

    const submitTest = async (finalAnswers) => {
        try {
            const { data } = await axios.post('/api/tests/submit', {
                answers: finalAnswers,
                category: category,
                timeTaken: 0, // TODO: Track total time
            }, {
                headers: {
                    Authorization: `Bearer ${user.token}` // Or rely on cookie/interceptor if set up. 
                    // AuthContext doesn't set global header, so we need to add it or setup axios interceptor.
                    // Wait, AuthContext uses axios.post but didn't set default headers.
                }
            });
            navigate(`/result/${data._id}`);
        } catch (error) {
            console.error("Submit failed", error);
        }
    };

    // Add Authorization header to axios calls manually here or globally.
    // Ideally globally. For now, I'll add it here.
    useEffect(() => {
        if (user?.token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${user.token}`;
        }
    }, [user]);

    if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
    if (questions.length === 0) return <div className="p-10 text-center">No questions found for this category.</div>;

    const currentQ = questions[currentIndex];

    return (
        <div className="min-h-[calc(100vh-64px)] py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 capitalize mb-1">{category} Test</h2>
                    <p className="text-gray-500">Choose the best answer for each question</p>
                </div>

                <div className={`flex items-center px-4 py-2 rounded-xl border-2 font-mono font-bold text-lg shadow-sm transition-colors ${timeLeft < 10 ? 'bg-red-50 border-red-200 text-red-600 animate-pulse' : 'bg-white border-indigo-100 text-indigo-600'
                    }`}>
                    <Clock size={20} className="mr-2" />
                    <span className="tracking-wider">
                        {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}
                    </span>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-8">
                <div className="flex justify-between text-sm font-medium text-gray-500 mb-2">
                    <span>Question {currentIndex + 1} of {questions.length}</span>
                    <span>{Math.round(((currentIndex) / questions.length) * 100)}% Completed</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
                    <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                    ></div>
                </div>
            </div>

            {/* Question Card */}
            <QuestionCard
                question={currentQ}
                selectedOption={selectedOption}
                onOptionSelect={handleOptionSelect}
                isDisabled={false}
            />

            {/* Footer */}
            <div className="mt-8 flex justify-between items-center">
                <div className="flex items-center text-sm text-amber-700 bg-amber-50 px-4 py-2 rounded-lg border border-amber-100">
                    <AlertCircle size={16} className="mr-2" />
                    <p>Questions auto-submit when timer ends</p>
                </div>

                <button
                    onClick={() => handleNext(false)}
                    className="bg-gray-900 text-white py-3 px-8 rounded-xl shadow-lg hover:bg-black hover:shadow-xl transition-all duration-200 font-semibold text-lg transform hover:-translate-y-0.5 active:translate-y-0"
                >
                    {currentIndex === questions.length - 1 ? 'Submit Test' : 'Next Question'}
                </button>
            </div>
        </div>
    );
};

export default TestPage;

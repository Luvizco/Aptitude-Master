import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, XCircle, Slash, Activity, Clock } from 'lucide-react';

const ResultPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResult = async () => {
            try {
                const { data } = await axios.get(`/api/tests/${id}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setResult(data);
                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch result", error);
                setLoading(false);
            }
        };
        if (user?.token) fetchResult();
    }, [id, user]);

    if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
    if (!result) return <div className="p-10 text-center">Result not found.</div>;

    return (
        <div className="min-h-[calc(100vh-64px)] py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden border border-white/50">
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-12 text-white text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full bg-white opacity-10 transform -skew-x-12"></div>
                        <h1 className="text-4xl font-extrabold mb-2 relative z-10">Test Complete!</h1>
                        <p className="opacity-90 uppercase tracking-widest font-semibold text-sm relative z-10">{result.category}</p>
                    </div>

                    <div className="p-8 sm:p-12">
                        <div className="flex flex-col md:flex-row justify-center items-center mb-12 space-y-8 md:space-y-0 md:space-x-16">
                            <div className="text-center">
                                <div className="text-6xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
                                    {result.score}
                                </div>
                                <div className="text-gray-500 uppercase tracking-wider font-bold text-xs">Total Score</div>
                            </div>
                            <div className="h-16 w-px bg-gray-200 hidden md:block"></div>
                            <div className="text-center">
                                <div className="text-6xl font-black text-gray-800 mb-2">{result.accuracy.toFixed(0)}<span className="text-4xl align-top">%</span></div>
                                <div className="text-gray-500 uppercase tracking-wider font-bold text-xs">Accuracy</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                            <div className="bg-green-50 p-6 rounded-2xl border border-green-100 flex flex-col items-center">
                                <div className="bg-green-100 p-3 rounded-full mb-3 text-green-600">
                                    <CheckCircle size={28} />
                                </div>
                                <p className="text-3xl font-bold text-green-700">{result.correctAnswers}</p>
                                <p className="text-xs text-green-600 uppercase font-bold tracking-wide">Correct</p>
                            </div>

                            <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex flex-col items-center">
                                <div className="bg-red-100 p-3 rounded-full mb-3 text-red-600">
                                    <XCircle size={28} />
                                </div>
                                <p className="text-3xl font-bold text-red-700">{result.wrongAnswers}</p>
                                <p className="text-xs text-red-600 uppercase font-bold tracking-wide">Wrong</p>
                            </div>

                            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-col items-center">
                                <div className="bg-gray-200 p-3 rounded-full mb-3 text-gray-600">
                                    <Slash size={28} />
                                </div>
                                <p className="text-3xl font-bold text-gray-700">{result.skipped}</p>
                                <p className="text-xs text-gray-500 uppercase font-bold tracking-wide">Skipped</p>
                            </div>

                            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex flex-col items-center">
                                <div className="bg-blue-100 p-3 rounded-full mb-3 text-blue-600">
                                    <Activity size={28} />
                                </div>
                                <p className="text-3xl font-bold text-blue-700">{result.totalQuestions}</p>
                                <p className="text-xs text-blue-600 uppercase font-bold tracking-wide">Total</p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <Link
                                to="/dashboard"
                                className="px-8 py-4 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-semibold text-lg text-center"
                            >
                                Back to Dashboard
                            </Link>
                            <Link
                                to={`/test/${result.category}`}
                                className="px-8 py-4 bg-gray-900 text-white rounded-xl hover:bg-black shadow-lg hover:shadow-xl transition-all font-semibold text-lg text-center"
                            >
                                Retake Test
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResultPage;

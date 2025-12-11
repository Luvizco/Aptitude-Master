import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Clock, Calendar } from 'lucide-react';

const HistoryPage = () => {
    const { user } = useAuth();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const { data } = await axios.get('/api/tests/history', {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setHistory(data);
                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch history", error);
                setLoading(false);
            }
        };
        if (user?.token) fetchHistory();
    }, [user]);

    if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Test History</h1>

                {history.length === 0 ? (
                    <div className="bg-white p-10 rounded-lg shadow text-center">
                        <p className="text-gray-500 mb-4">You haven't taken any tests yet.</p>
                        <Link to="/dashboard" className="text-indigo-600 font-medium hover:underline">Go to Dashboard</Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {history.map((test) => (
                            <div key={test._id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800 capitalize mb-1">{test.category}</h3>
                                        <div className="flex items-center text-sm text-gray-500 space-x-4">
                                            <span className="flex items-center"><Calendar size={14} className="mr-1" /> {new Date(test.createdAt).toLocaleDateString()}</span>
                                            <span className="flex items-center"><Clock size={14} className="mr-1" /> {new Date(test.createdAt).toLocaleTimeString()}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-2xl font-bold text-indigo-600">Score: {test.score}</div>
                                        <div className="text-sm text-gray-500">{test.accuracy.toFixed(0)}% Accuracy</div>
                                    </div>
                                    <div className="ml-4">
                                        <Link to={`/result/${test._id}`} className="px-4 py-2 border border-indigo-600 text-indigo-600 rounded hover:bg-indigo-50 text-sm font-medium">
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HistoryPage;

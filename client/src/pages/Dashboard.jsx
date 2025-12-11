import { Link } from 'react-router-dom';

// Import custom icons
import quantitativeIcon from '../assets/icons/quantitative.png';
import logicalIcon from '../assets/icons/logical.png';
import verbalIcon from '../assets/icons/verbal.png';
import dataIcon from '../assets/icons/data.png';

const categories = [
    {
        id: 'quantitative',
        name: 'Quantitative Aptitude',
        icon: quantitativeIcon,
        color: 'blue',
        count: '20+ Questions'
    },
    {
        id: 'logical',
        name: 'Logical Reasoning',
        icon: logicalIcon,
        color: 'purple',
        count: '20+ Questions'
    },
    {
        id: 'verbal',
        name: 'Verbal Ability',
        icon: verbalIcon,
        color: 'green',
        count: '20+ Questions'
    },
    {
        id: 'data',
        name: 'Data Interpretation',
        icon: dataIcon,
        color: 'orange',
        count: 'Coming Soon'
    },
];

const Dashboard = () => {
    return (
        <div className="min-h-[calc(100vh-64px)] py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
                        Master Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Aptitude Skills</span>
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Select a category below to start your practice session. Timed tests designed to improve your speed and accuracy.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {categories.map((cat) => (
                        <div key={cat.id} className="group relative bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100">
                            <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${cat.color === 'blue' ? 'from-blue-400 to-blue-600' : cat.color === 'purple' ? 'from-purple-400 to-purple-600' : cat.color === 'green' ? 'from-green-400 to-green-600' : 'from-orange-400 to-orange-600'}`}></div>
                            <div className="p-8 flex flex-col items-center text-center h-full">
                                <div className={`mb-6 p-4 rounded-2xl bg-opacity-10 group-hover:scale-110 transition-transform duration-300 ${cat.color === 'blue' ? 'bg-blue-500' : cat.color === 'purple' ? 'bg-purple-500' : cat.color === 'green' ? 'bg-green-500' : 'bg-orange-500'}`}>
                                    <img
                                        src={cat.icon}
                                        alt={cat.name}
                                        className="w-12 h-12 object-contain drop-shadow-lg group-hover:drop-shadow-2xl transition-all duration-300"
                                    />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-800 mb-2">{cat.name}</h3>
                                <p className="text-sm font-medium text-gray-500 mb-6 bg-gray-100 px-3 py-1 rounded-full">{cat.count}</p>

                                <div className="mt-auto w-full">
                                    {cat.id !== 'data' ? (
                                        <Link
                                            to={`/test/${cat.id}`}
                                            className="block w-full py-3 px-4 bg-gray-900 text-white font-semibold rounded-xl shadow-lg hover:bg-indigo-600 hover:shadow-indigo-500/30 transition-all duration-300 transform hover:-translate-y-1"
                                        >
                                            Start Test
                                        </Link>
                                    ) : (
                                        <button disabled className="block w-full py-3 px-4 bg-gray-200 text-gray-400 font-semibold rounded-xl cursor-not-allowed">
                                            Coming Soon
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

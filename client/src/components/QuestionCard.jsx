import React from 'react';

const QuestionCard = ({ question, selectedOption, onOptionSelect, isDisabled }) => {
    return (
        <div className="bg-white/80 backdrop-blur rounded-2xl shadow-xl border border-white/50 p-8">
            <h3 className="text-2xl font-semibold text-gray-800 mb-8 leading-relaxed">
                {question.text}
            </h3>
            <div className="space-y-4">
                {question.options.map((option, index) => (
                    <div
                        key={index}
                        onClick={() => !isDisabled && onOptionSelect(index)}
                        className={`group p-4 rounded-xl cursor-pointer border-2 transition-all duration-200 flex items-center ${selectedOption === index
                                ? 'bg-indigo-50 border-indigo-500 shadow-md transform scale-[1.02]'
                                : 'bg-white border-gray-100 hover:border-indigo-200 hover:shadow-sm hover:bg-gray-50'
                            } ${isDisabled ? 'cursor-default opacity-75' : ''}`}
                    >
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center mr-4 transition-colors ${selectedOption === index
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-gray-300 text-gray-300 group-hover:border-indigo-400'
                            }`}>
                            {selectedOption === index && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                        </div>
                        <span className={`text-lg transition-colors ${selectedOption === index ? 'text-indigo-900 font-medium' : 'text-gray-700 group-hover:text-gray-900'}`}>{option}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default QuestionCard;

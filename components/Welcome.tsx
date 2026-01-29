import React from 'react';

interface WelcomeProps {
    onPromptClick: (prompt: string) => void;
}

const Welcome: React.FC<WelcomeProps> = ({ onPromptClick }) => {
    const prompts = [
        "What are the main career paths after 12th commerce?",
        "Compare medical vs. non-medical streams.",
        "List top engineering colleges in Punjab for PSEB students.",
        "How can I prepare for the NEET exam?",
    ];

    return (
        <div className="flex flex-col items-start justify-end flex-1 p-4 md:p-8 h-full">
            <div className="w-full">
                <h1 className="text-4xl md:text-5xl font-medium text-gray-500 dark:text-gray-400 mb-4">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">Hello,</span>
                    <br />
                    How can I help you today?
                </h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-8">
                    {prompts.map((prompt, index) => (
                        <button
                            key={index}
                            onClick={() => onPromptClick(prompt)}
                            className="bg-gray-100 dark:bg-[#1e1f20] p-4 rounded-xl text-left text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#282a2d] transition-colors text-sm"
                        >
                            <p className="font-medium">{prompt}</p>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default React.memo(Welcome);
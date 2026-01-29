import React from 'react';
import GeminiIcon from './icons/GeminiIcon';

const Loader: React.FC = () => {
  return (
    <div className="flex items-start gap-4">
      <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-1">
        <GeminiIcon />
      </div>
      <div className="max-w-xl p-4 rounded-xl bg-gray-100 dark:bg-[#1E1F20] flex items-center space-x-2">
          <div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
          <div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
          <div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-pulse"></div>
      </div>
    </div>
  );
};

export default Loader;
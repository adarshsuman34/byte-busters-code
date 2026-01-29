import React from 'react';
import MenuIcon from './icons/MenuIcon';
import UserIcon from './icons/UserIcon';
import ChevronLeftIcon from './icons/ChevronLeftIcon';

interface HeaderProps {
    view: 'chat' | 'settings';
    onToggleSidebar: () => void;
    onNewChat: () => void;
    isSidebarOpen: boolean;
    onBack: () => void;
}

const Header: React.FC<HeaderProps> = ({ view, onToggleSidebar, isSidebarOpen, onBack }) => {
  return (
    <header className="p-4 flex-shrink-0">
      <div className="max-w-3xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-4">
            {view === 'chat' ? (
               <button 
              onClick={onToggleSidebar}
              className="text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors" 
              aria-label="Toggle sidebar">
                 <MenuIcon isOpen={isSidebarOpen} />
             </button>
            ) : (
              <button 
                onClick={onBack}
                className="text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors" 
                aria-label="Go back">
                  <ChevronLeftIcon />
              </button>
            )}
            <h1 className="text-xl font-medium text-gray-800 dark:text-gray-200">
            {view === 'chat' ? 'MargAI' : 'Settings'}
            </h1>
        </div>
        <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                <UserIcon />
            </div>
        </div>
      </div>
    </header>
  );
};

export default React.memo(Header);
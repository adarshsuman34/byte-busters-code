import React, { useState, useRef, useEffect } from 'react';
import { ChatSession } from '../types';
import PlusIcon from './icons/PlusIcon';
import SettingsIcon from './icons/SettingsIcon';
import HelpIcon from './icons/HelpIcon';
import UserIcon from './icons/UserIcon';
import ExportIcon from './icons/ExportIcon';

interface SidebarProps {
  isOpen: boolean;
  chatHistory: ChatSession[];
  activeChatId: string | null;
  isHistoryLoading: boolean;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onClose: () => void;
  onExportChat: () => void;
  onShowSettings: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  chatHistory,
  activeChatId,
  isHistoryLoading,
  onNewChat,
  onSelectChat,
  onClose,
  onExportChat,
  onShowSettings,
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <>
      {/* Overlay for mobile */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-60 z-20 transition-opacity md:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      ></div>

      <aside
        className={`
            h-full bg-gray-100 dark:bg-[#1E1F20] text-gray-900 dark:text-white flex flex-col flex-shrink-0 
            transition-all duration-300 ease-in-out z-30
            fixed top-0 left-0 w-64 md:static md:w-auto
            ${isOpen ? 'translate-x-0 md:w-72' : '-translate-x-full md:w-0'}
        `}
      >
        <div className={`
            flex-1 flex flex-col p-3 
            ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
            transition-opacity duration-200
        `}>
          {/* Header */}
          <div className="pb-2">
            <button
              onClick={onNewChat}
              className="w-full flex items-center gap-3 px-4 py-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors font-semibold"
            >
              <PlusIcon />
              New Chat
            </button>
          </div>

          {/* Chat History */}
          <nav className="flex-1 overflow-y-auto mt-4 scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
            <span className="px-3 text-sm font-medium text-gray-500 dark:text-gray-400">Recent</span>
            {isHistoryLoading ? (
              <div className="flex items-center justify-center p-4">
                 <div className="w-5 h-5 rounded-full border-2 border-gray-400 border-t-transparent animate-spin"></div>
              </div>
            ) : (
               <ul className="mt-2 space-y-1">
                {chatHistory.map((chat) => (
                  <li key={chat.id}>
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectChat(chat.id);
                      }}
                      className={`block w-full text-left px-3 py-2 rounded-full truncate text-sm transition-colors ${
                        activeChatId === chat.id
                          ? 'bg-blue-100 dark:bg-white/10 text-blue-700 dark:text-white'
                          : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      {chat.title}
                    </a>
                  </li>
                ))}
              </ul>
            )}
           
          </nav>
          
          {/* Settings Footer */}
          <div className="pt-2 mt-2 border-t border-black/10 dark:border-white/10" ref={settingsRef}>
            <div className="relative">
              {isSettingsOpen && (
                <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-[#282a2d] rounded-xl shadow-lg p-2 z-10 ring-1 ring-black/5 dark:ring-0">
                  <ul className="space-y-1">
                    <li>
                      <button 
                        onClick={onExportChat}
                        disabled={!activeChatId}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-sm text-gray-800 dark:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ExportIcon />
                        Export Chat
                      </button>
                    </li>
                    <li>
                      <button onClick={() => {
                          onShowSettings();
                          setIsSettingsOpen(false);
                      }} className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-sm text-gray-800 dark:text-gray-200">
                        <SettingsIcon />
                        Settings
                      </button>
                    </li>
                    <li>
                      <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-sm text-gray-800 dark:text-gray-200">
                        <HelpIcon />
                        Help & Feedback
                      </button>
                    </li>
                  </ul>
                </div>
              )}
              <button
                onClick={() => setIsSettingsOpen(prev => !prev)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-gray-700 dark:text-gray-300"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0">
                    <UserIcon />
                </div>
                <span className="flex-1 text-left text-sm font-medium truncate">MargAI User</span>
                <SettingsIcon />
              </button>
            </div>
          </div>

        </div>
      </aside>
    </>
  );
};

export default React.memo(Sidebar);
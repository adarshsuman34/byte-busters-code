

import React, { useRef, useEffect, useState } from 'react';
import { ChatMessage as ChatMessageType } from '../types';
import Message from './Message';
import ChatInput from './ChatInput';
import Loader from './Loader';
import Welcome from './Welcome';
import DownArrowIcon from './icons/DownArrowIcon';

interface ChatInterfaceProps {
  messages: ChatMessageType[];
  isLoading: boolean;
  error: string | null;
  onSendMessage: (input: string, file?: File | null) => void;
  isConnecting: boolean;
  isListening: boolean;
  onToggleVoiceSession: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  isLoading,
  error,
  onSendMessage,
  isConnecting,
  isListening,
  onToggleVoiceSession,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);
  const [isScrolledUp, setIsScrolledUp] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Auto-scroll only if user is already at the bottom
  useEffect(() => {
    if (isAtBottomRef.current) {
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [messages]);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollThreshold = 150; // Pixels from bottom to be considered "at bottom"
      const buttonThreshold = 300; // Pixels from bottom to show the button

      const atBottom = container.scrollHeight - container.scrollTop - container.clientHeight <= scrollThreshold;
      isAtBottomRef.current = atBottom;

      const showButton = container.scrollHeight - container.scrollTop - container.clientHeight > buttonThreshold;
      
      if (showButton !== isScrolledUp) {
         setIsScrolledUp(showButton);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col p-4 overflow-hidden">
      <div className="flex-1 relative">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="absolute inset-0 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-700 scrollbar-track-gray-200 dark:scrollbar-track-gray-900"
        >
          <div className="max-w-3xl mx-auto w-full">
              {messages.length === 0 ? (
                  <Welcome onPromptClick={onSendMessage} />
              ) : (
                  <div className="flex flex-col space-y-4 py-6">
                      {messages.map((msg) => (
                          <Message key={msg.id} message={msg} />
                      ))}
                      {isLoading && messages[messages.length - 1]?.role === 'user' && (
                          <Loader />
                      )}
                      <div ref={messagesEndRef} />
                  </div>
              )}
          </div>
        </div>

        {/* Scroll to Bottom Button */}
        <div className={`absolute bottom-4 right-6 z-10 transition-all duration-300 ${isScrolledUp ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
            <button
                onClick={scrollToBottom}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-[#282a2d] shadow-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-transform duration-200 ease-in-out transform hover:scale-110"
                aria-label="Scroll to bottom"
            >
                <DownArrowIcon />
            </button>
        </div>
      </div>
      <div className="pt-4 w-full">
         <div className="max-w-3xl mx-auto">
            {error && <p className="text-red-500 dark:text-red-400 text-center mb-2">{error}</p>}
            <ChatInput
            onSendMessage={onSendMessage}
            isLoading={isLoading}
            isConnecting={isConnecting}
            isListening={isListening}
            onToggleVoiceSession={onToggleVoiceSession}
            />
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;

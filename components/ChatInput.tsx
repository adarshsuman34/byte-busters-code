
import React, { useState, KeyboardEvent, useRef, useEffect } from 'react';
import SendIcon from './icons/SendIcon';
import MicrophoneIcon from './icons/MicrophoneIcon';
import PlusIcon from './icons/PlusIcon';
import CloseIcon from './icons/CloseIcon';

const StopIcon: React.FC = () => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="20" 
    height="20" 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className="text-white"
  >
    <rect x="6" y="6" width="12" height="12" rx="2"></rect>
  </svg>
);

interface ChatInputProps {
  onSendMessage: (input: string, file?: File | null) => void;
  isLoading: boolean;
  isConnecting: boolean;
  isListening: boolean;
  onToggleVoiceSession: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
  isConnecting,
  isListening,
  onToggleVoiceSession,
}) => {
  const [input, setInput] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
        setFile(selectedFile);
        setFilePreview(URL.createObjectURL(selectedFile));
    }
  }

  const handleRemoveFile = () => {
    setFile(null);
    if (filePreview) {
        URL.revokeObjectURL(filePreview);
        setFilePreview(null);
    }
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((input.trim() || file) && !isLoading) {
      onSendMessage(input, file);
      setInput('');
      handleRemoveFile();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };
  
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = `${scrollHeight}px`;
    }
  }, [input]);

  useEffect(() => {
    return () => {
        if (filePreview) {
            URL.revokeObjectURL(filePreview);
        }
    }
  }, [filePreview]);

  const canSend = (input.trim().length > 0 || !!file) && !isLoading;
  const isVoiceActive = isListening || isConnecting;

  return (
    <div className="flex flex-col">
       {filePreview && (
        <div className="bg-gray-100 dark:bg-[#1E1F20] p-2 rounded-t-2xl">
          <div className="relative w-20 h-20 group">
            <img src={filePreview} alt="Preview" className="w-full h-full object-cover rounded-lg" />
            <button 
              onClick={handleRemoveFile} 
              className="absolute -top-1 -right-1 bg-gray-700 dark:bg-gray-900 rounded-full p-0.5 text-white hover:bg-gray-600 dark:hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Remove file"
            >
              <CloseIcon />
            </button>
          </div>
        </div>
      )}
        <form 
        onSubmit={handleSubmit} 
        className={`bg-gray-100 dark:bg-[#1E1F20] px-2 py-2 flex items-center gap-2 transition-all duration-200 focus-within:ring-2 focus-within:ring-blue-500/80 ${filePreview ? 'rounded-b-2xl' : 'rounded-full'}`}
        >
        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*,video/*" style={{ display: 'none' }} />
        <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || isVoiceActive}
            className="p-2 text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed flex-shrink-0"
            aria-label="Attach file"
        >
            <PlusIcon />
        </button>
        <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? "Listening..." : "Message MargAI..."}
            className="w-full bg-transparent text-black dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none resize-none max-h-48 py-2"
            rows={1}
            disabled={isLoading || isVoiceActive}
        />
         <button
            type="button"
            onClick={onToggleVoiceSession}
            disabled={isLoading && !isVoiceActive}
            className={`w-10 h-10 flex items-center justify-center rounded-full text-white transition-colors flex-shrink-0
            ${isConnecting ? 'bg-yellow-600 animate-pulse' : ''}
            ${isListening ? 'bg-red-600 pulse-ring' : ''}
            ${!isVoiceActive ? 'bg-transparent text-gray-600 dark:text-white hover:bg-black/5 dark:hover:bg-white/10' : ''}
            ${isLoading && !isVoiceActive ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed' : ''}
            `}
            aria-label={isVoiceActive ? "Stop voice chat" : "Start voice chat"}
        >
            {isConnecting ? (
            <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
            ) : isListening ? (
            <StopIcon />
            ) : (
            <MicrophoneIcon />
            )}
        </button>
        {canSend && (
             <button
                type="submit"
                disabled={isLoading}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-600 text-white disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-blue-500 transition-colors flex-shrink-0"
                aria-label="Send message"
            >
                <SendIcon />
            </button>
        )}
        </form>
    </div>
  );
};

export default React.memo(ChatInput);
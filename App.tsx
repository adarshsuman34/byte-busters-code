import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Chat, LiveServerMessage, Part } from '@google/genai';
import { ChatMessage, ChatSession } from './types';
import { initializeChat, connectLive, createBlob, decode, decodeAudioData, generateChatTitle, fileToGenerativePart, handleError } from './services/geminiService';
import { supabase, fetchChatHistory, createChatSession, addMessageToSession, updateChatTitle, deleteAllChats } from './services/supabaseService';
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';
import Sidebar from './components/Sidebar';
import ExportChatModal from './components/ExportChatModal';
import SettingsPage from './components/SettingsPage';

const App: React.FC = () => {
  // --- State Management ---
  
  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState('dark');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'chat' | 'settings'>('chat');
  const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(true);

  // Chat State
  const [chatHistory, setChatHistory] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  // Text Chat State
  const [isTextLoading, setIsTextLoading] = useState<boolean>(false);
  const chatRef = useRef<Chat | null>(null);
  
  // Voice Chat State
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const sessionPromiseRef = useRef<ReturnType<typeof connectLive> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const outputSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const currentInputTranscriptionRef = useRef<string>('');
  const currentOutputTranscriptionRef = useRef<string>('');

  // --- Effects ---

  // Theme effect
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Initial setup and responsive sidebar
  useEffect(() => {
    try {
      chatRef.current = initializeChat();
      if (supabase) {
        setIsHistoryLoading(true);
        fetchChatHistory()
            .then(history => {
                setChatHistory(history);
                // Don't auto-select a chat, start with a new one.
                handleNewChat();
            })
            .catch(e => setError(handleError(e, 'Loading History')))
            .finally(() => setIsHistoryLoading(false));
      } else {
          setIsHistoryLoading(false); // No supabase, no loading
          handleNewChat(); // Start with a fresh chat
      }
    } catch (e: any) {
      setError(handleError(e, 'App Initialization'));
      setIsHistoryLoading(false);
    }

    const handleResize = () => setIsSidebarOpen(window.innerWidth >= 768);
    window.addEventListener('resize', handleResize);
    
    return () => {
      stopVoiceSession();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Update messages when active chat changes
  useEffect(() => {
    const activeChat = chatHistory.find(chat => chat.id === activeChatId);
    if (activeChat) {
      setMessages(activeChat.messages);
    } else {
       setMessages([]);
    }
  }, [activeChatId, chatHistory]);

  // --- Voice Chat Logic ---

  const stopVoiceSession = useCallback(() => {
      sessionPromiseRef.current?.then(session => session.close());
      sessionPromiseRef.current = null;
      
      mediaStreamRef.current?.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;

      if(scriptProcessorRef.current && mediaStreamSourceRef.current) {
        mediaStreamSourceRef.current.disconnect(scriptProcessorRef.current);
      }
      scriptProcessorRef.current?.disconnect();
      scriptProcessorRef.current = null;
      
      inputAudioContextRef.current?.close().catch(console.error);
      outputAudioContextRef.current?.close().catch(console.error);
      inputAudioContextRef.current = null;
      outputAudioContextRef.current = null;
      
      outputSourcesRef.current.forEach(source => source.stop());
      outputSourcesRef.current.clear();

      setIsListening(false);
      setIsConnecting(false);
  }, []);

  // --- Handlers ---
  
  const handleToggleTheme = useCallback(() => {
    setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
  }, []);

  const handleShowSettings = useCallback(() => {
    setCurrentView('settings');
    if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
    }
  }, []);

  const handleShowChat = useCallback(() => {
      setCurrentView('chat');
  }, []);

  // --- Chat Management ---

  const handleNewChat = useCallback(() => {
    stopVoiceSession();
    setActiveChatId(null);
    setMessages([]); // Explicitly clear messages for a new chat
    chatRef.current = initializeChat(); // Re-initialize for fresh context
    if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
    }
  }, [stopVoiceSession]);
  
  const handleClearAllChats = useCallback(async () => {
    if (window.confirm("Are you sure you want to delete all chat history? This action cannot be undone.")) {
      if (supabase) {
        try {
          await deleteAllChats();
        } catch(e: any) {
          setError(handleError(e, 'Clearing History'));
          return; // Stop if DB delete fails
        }
      }
      
      stopVoiceSession();
      setChatHistory([]);
      setActiveChatId(null);
      setMessages([]);
      chatRef.current = initializeChat();
      setCurrentView('chat');
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    }
  }, [stopVoiceSession]);

  const handleSelectChat = useCallback((chatId: string) => {
    stopVoiceSession();
    const selectedChat = chatHistory.find(chat => chat.id === chatId);
    if (selectedChat) {
      setActiveChatId(chatId);
      const history = selectedChat.messages
        .map(msg => ({
            role: msg.role,
            parts: [{ text: msg.text }]
        }));
      chatRef.current = initializeChat(history);
      if (window.innerWidth < 768) {
          setIsSidebarOpen(false);
      }
    }
  }, [chatHistory, stopVoiceSession]);


  // --- Text Chat Logic ---
  const handleSendMessage = useCallback(async (userInput: string, imageFile?: File | null) => {
    if ((!userInput.trim() && !imageFile) || isTextLoading) return;

    setError(null);
    setIsTextLoading(true);

    let sessionToUpdateId = activeChatId;
    let newChatCreated = false;
    let imageUrl: string | undefined;

    try {
      // If it's a new chat, create the session on the backend first.
      if (!sessionToUpdateId) {
        newChatCreated = true;
        const tempTitle = userInput.substring(0, 40) || 'Image Query';
        if (supabase) {
            const newSession = await createChatSession(tempTitle);
            setChatHistory(prev => [newSession, ...prev]);
            sessionToUpdateId = newSession.id;
            setActiveChatId(newSession.id);
        } else {
            // Fallback to local-only behavior if Supabase isn't configured
            const newChat = { id: `local-${Date.now()}`, title: tempTitle, messages: [] };
            setChatHistory(prev => [newChat, ...prev]);
            sessionToUpdateId = newChat.id;
            setActiveChatId(sessionToUpdateId);
        }
      }

      if (!sessionToUpdateId) throw new Error("Could not determine active chat session.");
      
      imageUrl = imageFile ? URL.createObjectURL(imageFile) : undefined;
      const userMessage: ChatMessage = { id: `user-${Date.now()}`, role: 'user', text: userInput, image: imageUrl };
      
      if (supabase) {
          await addMessageToSession(sessionToUpdateId, { role: 'user', text: userInput, image: imageUrl });
      }

      const botMessageId = `model-${Date.now()}`;
      const botMessagePlaceholder: ChatMessage = { id: botMessageId, role: 'model', text: '' };

      // Optimistically update UI
      setMessages(prev => [...prev, userMessage, botMessagePlaceholder]);
      setChatHistory(prev => prev.map(chat => 
          chat.id === sessionToUpdateId ? { ...chat, messages: [...chat.messages, userMessage, botMessagePlaceholder] } : chat
      ));

      if (!chatRef.current) throw new Error("Chat session not initialized.");

      const parts: (string | Part)[] = [];
      if (imageFile) {
          const imagePart = await fileToGenerativePart(imageFile);
          parts.push(imagePart);
      }
      if (userInput) {
          parts.push(userInput);
      }
      
      const stream = await chatRef.current.sendMessageStream({ message: parts });
      
      let fullResponse = '';
      for await (const chunk of stream) {
          fullResponse += chunk.text;
          setMessages(prev => {
              const newMessages = prev.slice(0, -1);
              newMessages.push({ ...prev[prev.length - 1], text: fullResponse });
              return newMessages;
          });
      }
      
      const finalBotMessage: ChatMessage = { id: botMessageId, role: 'model', text: fullResponse };
      
      if (supabase) {
        await addMessageToSession(sessionToUpdateId, { role: 'model', text: fullResponse });
      }

      setChatHistory(prev => prev.map(chat => {
          if (chat.id !== sessionToUpdateId) return chat;
          const updatedMessages = chat.messages.map(msg => msg.id === botMessageId ? finalBotMessage : msg);
          return { ...chat, messages: updatedMessages };
      }));

      if (newChatCreated) {
          const title = await generateChatTitle(userInput || "Analyze this image");
          if (supabase) {
              await updateChatTitle(sessionToUpdateId, title);
          }
          setChatHistory(prev => prev.map(chat =>
              chat.id === sessionToUpdateId ? { ...chat, title } : chat
          ));
      }

    } catch (e: any) {
        const errorMessage = handleError(e, 'Send Message');
        setError(errorMessage);
        const errorBotMessage: ChatMessage = { id: `model-${Date.now()}`, role: 'model', text: errorMessage };
        setMessages(prev => [...prev.slice(0, -1), errorBotMessage]);
    } finally {
        setIsTextLoading(false);
        if (imageUrl) {
            URL.revokeObjectURL(imageUrl);
        }
    }
  }, [isTextLoading, activeChatId]);


  const handleVoiceMessage = useCallback(async (message: LiveServerMessage) => {
    if (message.serverContent?.inputTranscription) {
      currentInputTranscriptionRef.current += message.serverContent.inputTranscription.text;
    }
    if (message.serverContent?.outputTranscription) {
      currentOutputTranscriptionRef.current += message.serverContent.outputTranscription.text;
    }

    if (message.serverContent?.turnComplete) {
      const userInput = currentInputTranscriptionRef.current.trim();
      const modelOutput = currentOutputTranscriptionRef.current.trim();
      
      let currentChatId = activeChatId;

      // Handle new chat creation on first voice input
      if (!currentChatId && userInput) {
        const tempTitle = userInput.substring(0, 40) + (userInput.length > 40 ? '...' : '');
        let newChat: ChatSession;
        if (supabase) {
          newChat = await createChatSession(tempTitle);
        } else {
          newChat = { id: `local-${Date.now()}`, title: tempTitle, messages: [] };
        }

        currentChatId = newChat.id;
        setChatHistory(prev => [newChat, ...prev]);
        setActiveChatId(newChat.id);
        
        generateChatTitle(userInput).then(title => {
            if (supabase) updateChatTitle(newChat.id, title);
            setChatHistory(prev => prev.map(chat => chat.id === newChat.id ? { ...chat, title } : chat));
        });
      }

      if (currentChatId) {
        if (userInput && supabase) await addMessageToSession(currentChatId, { role: 'user', text: userInput });
        if (modelOutput && supabase) await addMessageToSession(currentChatId, { role: 'model', text: modelOutput });
      }

      const newMessages: ChatMessage[] = [];
      if (userInput) newMessages.push({ id: `user-${Date.now()}`, role: 'user', text: userInput });
      if (modelOutput) newMessages.push({ id: `model-${Date.now()}`, role: 'model', text: modelOutput });

      if (newMessages.length > 0) {
        setMessages(prev => [...prev, ...newMessages]);
        if(currentChatId) {
            setChatHistory(prev => prev.map(chat =>
                chat.id === currentChatId ? { ...chat, messages: [...chat.messages, ...newMessages] } : chat
            ));
        }
      }
      
      currentInputTranscriptionRef.current = '';
      currentOutputTranscriptionRef.current = '';
    }

    // Audio playback logic
    const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
    if (base64Audio && outputAudioContextRef.current) {
      const outputCtx = outputAudioContextRef.current;
      nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
      const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
      const source = outputCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outputCtx.destination);
      source.addEventListener('ended', () => { outputSourcesRef.current.delete(source); });
      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += audioBuffer.duration;
      outputSourcesRef.current.add(source);
    }
    
    if (message.serverContent?.interrupted) {
        outputSourcesRef.current.forEach(source => source.stop());
        outputSourcesRef.current.clear();
        nextStartTimeRef.current = 0;
    }
  }, [activeChatId]);

  const startVoiceSession = useCallback(async () => {
    setError(null);
    setIsConnecting(true);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: true, echoCancellation: true } });
      mediaStreamRef.current = stream;

      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      nextStartTimeRef.current = 0;

      sessionPromiseRef.current = connectLive({
          onopen: () => {
              setIsConnecting(false);
              setIsListening(true);
              if(!inputAudioContextRef.current) return;
              const source = inputAudioContextRef.current.createMediaStreamSource(stream);
              mediaStreamSourceRef.current = source;
              const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
              scriptProcessorRef.current = scriptProcessor;
              scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                  const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                  const pcmBlob = createBlob(inputData);
                  sessionPromiseRef.current?.then((session) => { session.sendRealtimeInput({ media: pcmBlob }); });
              };
              source.connect(scriptProcessor);
              scriptProcessor.connect(inputAudioContextRef.current.destination);
          },
          onmessage: handleVoiceMessage,
          onerror: (e: ErrorEvent) => { setError(handleError(e, 'Voice Session')); stopVoiceSession(); },
          onclose: (e: CloseEvent) => { stopVoiceSession(); },
      });

    } catch (err) {
      setError(handleError(err, 'Start Voice Session'));
      setIsConnecting(false);
    }
  }, [handleVoiceMessage, stopVoiceSession]);

  const handleToggleVoiceSession = useCallback(() => {
    if (isListening || isConnecting) {
      stopVoiceSession();
    } else {
      startVoiceSession();
    }
  }, [isListening, isConnecting, startVoiceSession, stopVoiceSession]);

  const activeChat = chatHistory.find(chat => chat.id === activeChatId);

  return (
    <div className="flex h-screen font-sans">
      <Sidebar 
        isOpen={isSidebarOpen}
        chatHistory={chatHistory}
        activeChatId={activeChatId}
        isHistoryLoading={isHistoryLoading}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onClose={() => setIsSidebarOpen(false)}
        onExportChat={() => setIsExportModalOpen(true)}
        onShowSettings={handleShowSettings}
      />
      <main className="flex-1 flex flex-col h-screen bg-white dark:bg-[#131314]">
        <Header 
            view={currentView}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
            onNewChat={handleNewChat}
            isSidebarOpen={isSidebarOpen}
            onBack={handleShowChat}
        />
        {currentView === 'chat' ? (
          <ChatInterface
            messages={messages}
            isLoading={isTextLoading}
            error={error}
            onSendMessage={handleSendMessage}
            isConnecting={isConnecting}
            isListening={isListening}
            onToggleVoiceSession={handleToggleVoiceSession}
          />
        ) : (
          <SettingsPage
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onClearAllChats={handleClearAllChats}
          />
        )}
      </main>
      <ExportChatModal 
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        chatSession={activeChat}
      />
    </div>
  );
};

export default App;
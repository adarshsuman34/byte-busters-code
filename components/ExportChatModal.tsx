import React from 'react';
import { ChatSession } from '../types';
import CloseIcon from './icons/CloseIcon';

interface ExportChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  chatSession: ChatSession | undefined;
}

const ExportChatModal: React.FC<ExportChatModalProps> = ({ isOpen, onClose, chatSession }) => {
  if (!isOpen) return null;

  const formatChatToText = (): string => {
    if (!chatSession) return 'No chat session selected.';
    
    let content = `Title: ${chatSession.title}\n`;
    content += `Exported on: ${new Date().toLocaleString()}\n\n`;
    content += '------------------------------------\n\n';

    chatSession.messages.forEach(message => {
        const prefix = message.role === 'user' ? 'You' : 'MargAI';
        content += `${prefix}:\n${message.text}\n\n`;
        if (message.image) {
            content += `[Image Attached]\n\n`;
        }
        content += '------------------------------------\n\n';
    });

    return content;
  };

  const handleTxtExport = () => {
    if (!chatSession) return;
    const textContent = formatChatToText();
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeTitle = chatSession.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `${safeTitle}_export.txt`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onClose();
  };

  const handlePdfExport = () => {
    if (!chatSession) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to export as PDF.');
      return;
    }

    const chatHtml = chatSession.messages.map(msg => `
      <div class="message ${msg.role}">
        <div class="role">${msg.role === 'user' ? 'You' : 'MargAI'}</div>
        <div class="text">${msg.text.replace(/\n/g, '<br>')}</div>
        ${msg.image ? '<div class="image">[Image was attached]</div>' : ''}
      </div>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Export: ${chatSession.title}</title>
          <style>
            body { font-family: sans-serif; margin: 2rem; }
            h1 { font-size: 1.5rem; border-bottom: 1px solid #ccc; padding-bottom: 0.5rem; margin-bottom: 1rem; }
            .message { margin-bottom: 1.5rem; }
            .role { font-weight: bold; margin-bottom: 0.25rem; text-transform: capitalize; }
            .text { white-space: pre-wrap; word-wrap: break-word; }
            .image { font-style: italic; color: #555; margin-top: 0.5rem; }
            .user .role { color: #0056b3; }
            .model .role { color: #2a7e2e; }
          </style>
        </head>
        <body>
          <h1>${chatSession.title}</h1>
          <p style="color: #666; font-size: 0.8rem;">Exported on: ${new Date().toLocaleString()}</p>
          <hr/>
          ${chatHtml}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    // Use a timeout to ensure content is loaded before printing
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);

    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4 transition-opacity"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-[#282a2d] rounded-2xl shadow-xl w-full max-w-md p-6 text-gray-900 dark:text-gray-200 relative animate-slide-in-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-3 right-3 p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10" aria-label="Close modal">
            <CloseIcon />
        </button>
        <h2 className="text-xl font-semibold mb-2">Export Chat</h2>
        {chatSession ? (
            <>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 truncate">
                    Exporting: <span className="font-medium">{chatSession.title}</span>
                </p>
                <div className="space-y-3">
                    <button 
                        onClick={handleTxtExport}
                        className="w-full text-left p-4 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                    >
                        <h3 className="font-semibold">Download as TXT</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">A simple, lightweight text file of your conversation.</p>
                    </button>
                    <button 
                        onClick={handlePdfExport}
                        className="w-full text-left p-4 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                    >
                        <h3 className="font-semibold">Save as PDF</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Creates a formatted PDF document via the print dialog.</p>
                    </button>
                </div>
            </>
        ) : (
            <p className="text-gray-600 dark:text-gray-400 mt-4">No active chat to export. Please select a chat first.</p>
        )}
      </div>
    </div>
  );
};

export default ExportChatModal;
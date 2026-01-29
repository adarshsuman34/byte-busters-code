
import React, { useMemo, useState } from 'react';
import { marked } from 'marked';
import { ChatMessage } from '../types';
import GeminiIcon from './icons/GeminiIcon';
import UserIcon from './icons/UserIcon';
import CopyIcon from './icons/CopyIcon';
import CheckIcon from './icons/CheckIcon';

interface MessageProps {
  message: ChatMessage;
}

// Configure Marked to render GFM and line breaks.
marked.use({
  gfm: true,
  breaks: true,
});

const Message: React.FC<MessageProps> = ({ message }) => {
  const [isCopied, setIsCopied] = useState(false);
  const isModel = message.role === 'model';
  
  const containerClasses = `flex items-center gap-2 message-animate w-full group ${isModel ? 'justify-start' : 'justify-end'}`;
  const messageContainerClasses = `flex items-start gap-3 max-w-xl ${isModel ? '' : 'flex-row-reverse'}`
  const bubbleClasses = `p-4 rounded-2xl text-gray-900 dark:text-gray-200 ${isModel ? 'bg-gray-100 dark:bg-[#1E1F20]' : 'bg-blue-600/10 dark:bg-blue-600/20'}`;
  
  // Apply Tailwind's typography plugin classes for beautiful markdown rendering.
  const textClasses = `prose dark:prose-invert prose-sm max-w-none 
                       prose-p:my-2 prose-ul:my-2 prose-ol:my-2 prose-li:my-1
                       prose-a:text-blue-500 hover:prose-a:text-blue-400 dark:prose-a:text-blue-400 dark:hover:prose-a:text-blue-300
                       prose-pre:bg-black/10 dark:prose-pre:bg-black/20 prose-pre:p-3 prose-pre:rounded-md
                       prose-code:bg-black/10 dark:prose-code:bg-black/20 prose-code:px-1 prose-code:py-0.5 prose-code:rounded`;

  const handleCopy = async () => {
    if (!message.text || isCopied) return;
    try {
      await navigator.clipboard.writeText(message.text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000); // Revert icon after 2 seconds
    } catch (err) {
      console.error('Failed to copy text:', err);
      // Optionally, show an error state to the user
    }
  };

  const parsedHtml = useMemo(() => {
    // A simple guard for streaming responses with unclosed code blocks
    const textToParse = (message.text.match(/```/g) || []).length % 2 !== 0
      ? `${message.text}\n\`\`\``
      : message.text;

    // Use marked's renderer for basic link sanitization
    const renderer = new marked.Renderer();
    const originalLinkRenderer = renderer.link.bind(renderer);

    // FIX: The signature for renderer.link has changed in newer versions of `marked`.
    // It now accepts a single token object instead of separate href, title, and text arguments.
    // We adapt the logic to use the new signature while preserving the original intent.
    renderer.link = (token: any) => {
      const { href } = token;
      const html = originalLinkRenderer(token);

      if (typeof html !== 'string') {
        return token.text || '';
      }

      if (href && (href.startsWith('http:') || href.startsWith('https://'))) {
        return html.replace(/^<a /, '<a target="_blank" rel="noopener noreferrer" ');
      }
      
      // For unsafe links, return just the text content, extracted from the rendered HTML.
      const match = html.match(/>(.*)<\/a>/s);
      return match ? match[1] : token.text || '';
    };

    return marked.parse(textToParse, { renderer });
  }, [message.text]);

  return (
    <div className={containerClasses}>
       {!isModel && (
         <div className="self-end mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
                onClick={handleCopy}
                disabled={!message.text}
                className="p-1.5 rounded-full text-gray-500 dark:text-gray-400 hover:bg-black/10 dark:hover:bg-white/10"
                aria-label={isCopied ? "Copied" : "Copy message"}
            >
                {isCopied ? <CheckIcon /> : <CopyIcon />}
            </button>
        </div>
       )}
      <div className={messageContainerClasses}>
        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center">
            {isModel ? <GeminiIcon /> : (
                <div className="w-full h-full rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                    <UserIcon />
                </div>
            )}
        </div>
        <div className={bubbleClasses}>
            {message.image && (
                <div className="mb-2">
                    <img src={message.image} alt="User upload" className="rounded-lg max-w-xs max-h-64 object-contain" />
                </div>
            )}
            {message.text && (
                <div 
                    className={textClasses}
                    dangerouslySetInnerHTML={{ __html: parsedHtml as string }} 
                />
            )}
        </div>
      </div>
       {isModel && (
         <div className="self-end mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
                onClick={handleCopy}
                disabled={!message.text}
                className="p-1.5 rounded-full text-gray-500 dark:text-gray-400 hover:bg-black/10 dark:hover:bg-white/10"
                aria-label={isCopied ? "Copied" : "Copy message"}
            >
                {isCopied ? <CheckIcon /> : <CopyIcon />}
            </button>
        </div>
       )}
    </div>
  );
};

export default React.memo(Message);
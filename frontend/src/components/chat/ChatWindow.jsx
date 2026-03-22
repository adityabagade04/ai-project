import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';

export default function ChatWindow({ messages, isThinking }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  return (
    <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 sm:px-6 py-4 flex flex-col gap-4 scroll-smooth">
      {messages.map((msg, idx) => (
        <MessageBubble key={idx} role={msg.role} content={msg.content} />
      ))}
      {isThinking && (
        <div className="flex items-center gap-3 w-full">
          <div className="w-8 h-8 rounded-full bg-[var(--agent-bubble)] flex items-center justify-center shrink-0 text-primary">
            <span className="text-sm">⚕</span>
          </div>
          <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-[var(--agent-bubble)] text-[var(--text)] text-sm">
            <span className="inline-block w-2 h-2 rounded-full bg-current animate-bounce mr-1" style={{ animationDelay: '0ms' }} />
            <span className="inline-block w-2 h-2 rounded-full bg-current animate-bounce mr-1" style={{ animationDelay: '150ms' }} />
            <span className="inline-block w-2 h-2 rounded-full bg-current animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}

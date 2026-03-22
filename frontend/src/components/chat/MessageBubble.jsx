import React from 'react';
import { Stethoscope, User } from 'lucide-react';

export default function MessageBubble({ role, content }) {
  const isAgent = role === 'agent';
  return (
    <div className={`flex items-end gap-3 w-full ${isAgent ? '' : 'flex-row-reverse'}`}>
      {isAgent && (
        <div className="w-8 h-8 rounded-full bg-[var(--agent-bubble)] flex items-center justify-center shrink-0 text-primary">
          <Stethoscope size={16} />
        </div>
      )}
      <div
        className={`max-w-[85%] sm:max-w-[75%] px-4 py-3 rounded-2xl text-sm ${
          isAgent
            ? 'rounded-tl-sm bg-[var(--agent-bubble)] text-[var(--text)]'
            : 'rounded-tr-sm bg-[var(--user-bubble)] text-white'
        }`}
      >
        {content}
      </div>
      {!isAgent && (
        <div className="w-8 h-8 rounded-full bg-[var(--user-bubble)] flex items-center justify-center shrink-0 text-white">
          <User size={16} />
        </div>
      )}
    </div>
  );
}

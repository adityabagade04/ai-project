import React from 'react';

export default function MessageBubble({ role, content }) {
  const isAgent = role === 'agent';
  return (
    <div className={`message-row ${isAgent ? 'agent-row' : 'user-row'}`}>
      {isAgent && (
        <div className="avatar agent-avatar">
          <span>⚕</span>
        </div>
      )}
      <div className={`bubble ${isAgent ? 'agent-bubble' : 'user-bubble'}`}>
        {content}
      </div>
      {!isAgent && (
        <div className="avatar user-avatar">
          <span>👤</span>
        </div>
      )}
    </div>
  );
}

import React, { useState, useRef, useEffect } from 'react';

export default function InputBox({ onSend, disabled, placeholder }) {
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
  };

  return (
    <form className="input-box" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder || 'Type your answer here...'}
        disabled={disabled}
        className="text-input"
      />
      <button type="submit" disabled={disabled || !text.trim()} className="send-btn">
        Send
      </button>
    </form>
  );
}

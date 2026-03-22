import React from 'react';

export default function OptionButtons({ options, onSelect, disabled }) {
  if (!options || options.length === 0) return null;
  return (
    <div className="options-container">
      <p className="options-label">Quick select:</p>
      <div className="options-row">
        {options.map((option, idx) => (
          <button
            key={idx}
            className="option-btn"
            onClick={() => onSelect(option)}
            disabled={disabled}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

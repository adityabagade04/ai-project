import React from 'react';

export default function OptionButtons({ options, onSelect, disabled }) {
  if (!options || options.length === 0) return null;
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-[var(--text-muted)]">Quick select</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option, idx) => (
          <button
            key={idx}
            onClick={() => onSelect(option)}
            disabled={disabled}
            className="px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-sm hover:bg-[var(--surface-2)] hover:border-[var(--border-strong)] disabled:opacity-50 transition-colors"
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

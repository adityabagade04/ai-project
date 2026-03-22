import React from 'react';
import { useLocation } from 'react-router-dom';
import { Sun, Moon, RefreshCw, User } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const PAGE_META = {
  '/': { title: 'Triage Agent', subtitle: 'AI-powered initial symptom screening' },
  '/routine': { title: 'Daily Routine', subtitle: 'Daily wellness check-in & habit tracking' },
  '/reports': { title: 'My Reports', subtitle: 'Past triage and wellness sessions' },
};

export default function Header({ onRestart, onLoginClick }) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const meta = PAGE_META[pathname] || PAGE_META['/'];

  return (
    <header className="bg-[var(--header-bg)] border-b border-[var(--border)] px-4 sm:px-6 h-14 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <div>
          <div className="text-base font-semibold text-[var(--text)] truncate">{meta.title}</div>
          <div className="text-xs text-[var(--text-muted)] truncate">{meta.subtitle}</div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onRestart && (
          <button
            onClick={onRestart}
            title="New session"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] transition-colors"
          >
            <RefreshCw size={15} />
          </button>
        )}
        <button
          onClick={toggleTheme}
          title="Toggle theme"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] transition-colors"
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
        </button>
        {user ? (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--surface-2)] text-[var(--text)] text-[13px]">
            <User size={13} />
            <span className="truncate max-w-[120px]">{user.email?.split('@')[0] ?? 'User'}</span>
          </div>
        ) : (
          <button
            onClick={onLoginClick}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--surface-2)] text-[var(--text-muted)] text-[13px] hover:bg-[var(--surface-3)] hover:text-[var(--text)] transition-colors font-sans cursor-pointer border-none"
          >
            <User size={13} />
            Guest
          </button>
        )}
      </div>
    </header>
  );
}

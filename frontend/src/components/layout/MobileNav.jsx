import React from 'react';
import { NavLink } from 'react-router-dom';
import { Stethoscope, CalendarCheck, FileText, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileNav({ onLoginClick }) {
  const { user } = useAuth();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[var(--surface)] dark:bg-[var(--surface)] border-t border-[var(--border)] safe-area-pb">
      <div className="flex items-center justify-around h-14 px-2">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center justify-center flex-1 py-2 px-3 rounded-lg transition-colors min-w-0 ${
              isActive ? 'text-primary bg-primary/10' : 'text-[var(--text-muted)]'
            }`
          }
        >
          <Stethoscope size={20} className="shrink-0" />
          <span className="text-[10px] font-medium mt-0.5 truncate w-full text-center">Triage</span>
        </NavLink>
        <NavLink
          to="/routine"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center flex-1 py-2 px-3 rounded-lg transition-colors min-w-0 ${
              isActive ? 'text-primary bg-primary/10' : 'text-[var(--text-muted)]'
            }`
          }
        >
          <CalendarCheck size={20} className="shrink-0" />
          <span className="text-[10px] font-medium mt-0.5 truncate w-full text-center">Routine</span>
        </NavLink>
        {user && (
          <NavLink
            to="/reports"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-2 px-3 rounded-lg transition-colors min-w-0 ${
                isActive ? 'text-primary bg-primary/10' : 'text-[var(--text-muted)]'
              }`
            }
          >
            <FileText size={20} className="shrink-0" />
            <span className="text-[10px] font-medium mt-0.5 truncate w-full text-center">Reports</span>
          </NavLink>
        )}
        <button
          onClick={!user ? onLoginClick : undefined}
          className={`flex flex-col items-center justify-center flex-1 py-2 px-3 rounded-lg min-w-0 ${
            user ? 'text-[var(--text-muted)]' : 'text-[var(--text-muted)] active:bg-primary/10'
          }`}
        >
          <User size={20} className="shrink-0" />
          <span className="text-[10px] font-medium mt-0.5 truncate w-full text-center">
            {user ? user.email?.split('@')[0] : 'Login'}
          </span>
        </button>
      </div>
    </nav>
  );
}

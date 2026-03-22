import React from 'react';
import { NavLink } from 'react-router-dom';
import { Stethoscope, CalendarCheck, LogIn, LogOut, User, Activity, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import clsx from 'clsx';

export default function Sidebar({ onLoginClick }) {
  const { user, logout } = useAuth();

  return (
    <aside className="hidden md:flex w-60 min-w-[240px] h-screen flex-col bg-[var(--sidebar-bg)] border-r border-[var(--border)] z-10 shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-2.5 py-5 px-4 pb-4 border-b border-white/10">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-white shrink-0">
          <Activity size={18} />
        </div>
        <div>
          <div className="text-base font-bold text-[#e8f4fb] tracking-wide">MediAssist</div>
          <div className="text-[10px] text-[var(--sidebar-text-muted)] mt-0.5">AI Health Platform</div>
        </div>
      </div>

      {/* Navigation */}
      <div className="py-4 px-3">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--sidebar-text-muted)] px-2 mb-1.5">Agents</div>

        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-2.5 py-2 px-2.5 rounded-lg text-sm text-[var(--sidebar-text)] transition-colors w-full text-left no-underline',
              isActive && 'bg-primary/20 text-primary',
              !isActive && 'hover:bg-[var(--sidebar-hover)] hover:text-[#e8f4fb]'
            )
          }
        >
          <Stethoscope size={16} className="shrink-0" />
          <span className="flex-1">Triage Agent</span>
        </NavLink>

        <NavLink
          to="/routine"
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-2.5 py-2 px-2.5 rounded-lg text-sm text-[var(--sidebar-text)] transition-colors w-full text-left no-underline',
              isActive && 'bg-primary/20 text-primary',
              !isActive && 'hover:bg-[var(--sidebar-hover)] hover:text-[#e8f4fb]'
            )
          }
        >
          <CalendarCheck size={16} className="shrink-0" />
          <span className="flex-1">Daily Routine</span>
          <span className="text-[10px] bg-primary text-white px-1.5 py-0.5 rounded-full font-semibold">New</span>
        </NavLink>

        {user && (
          <NavLink
            to="/reports"
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-2.5 py-2 px-2.5 rounded-lg text-sm text-[var(--sidebar-text)] transition-colors w-full text-left no-underline',
                isActive && 'bg-primary/20 text-primary',
                !isActive && 'hover:bg-[var(--sidebar-hover)] hover:text-[#e8f4fb]'
              )
            }
          >
            <FileText size={16} className="shrink-0" />
            <span className="flex-1">My Reports</span>
          </NavLink>
        )}
      </div>

      {/* Footer — user status */}
      <div className="mt-auto py-3 px-3 border-t border-white/10">
        <div className="flex items-center gap-2.5 py-2 px-2.5 rounded-lg text-[var(--sidebar-text)]">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-[13px] shrink-0">
            <User size={14} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium text-[var(--sidebar-text)] truncate">{user?.email?.split('@')[0] ?? 'Guest'}</div>
            <div className="text-[11px] text-[var(--sidebar-text-muted)] truncate">{user?.email ?? 'Not signed in'}</div>
          </div>
        </div>
        <button
          onClick={user ? logout : onLoginClick}
          className="w-full mt-1.5 py-2 px-3 rounded-lg text-[13px] font-medium flex items-center justify-center gap-2 bg-primary/15 border border-primary/30 text-primary hover:bg-primary/25 transition-colors font-sans"
        >
          {user ? <><LogOut size={14} />Sign Out</> : <><LogIn size={14} />Login / Register</>}
        </button>
      </div>
    </aside>
  );
}

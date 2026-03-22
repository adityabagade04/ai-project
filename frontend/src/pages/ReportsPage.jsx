import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, CalendarCheck, Stethoscope, FileDown, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/layout/Header';
import { getTriageSessions } from '../api/chatApi';
import { getRoutineSessions, getRoutineReportUrl } from '../api/routineApi';
import { getReportUrl } from '../api/chatApi';

export default function ReportsPage({ onLoginClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [triageSessions, setTriageSessions] = useState([]);
  const [routineSessions, setRoutineSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        const [triageRes, routineRes] = await Promise.all([
          getTriageSessions(),
          getRoutineSessions(),
        ]);
        setTriageSessions(triageRes.sessions || []);
        setRoutineSessions(routineRes.sessions || []);
      } catch (e) {
        setError(e.response?.status === 401 ? 'Please log in to view your reports.' : e.message || 'Failed to load reports.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [user]);

  const formatDate = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { dateStyle: 'medium' }) + ' ' + d.toLocaleTimeString(undefined, { timeStyle: 'short' });
  };

  if (!user) {
    return (
      <div className="flex flex-col flex-1 min-h-0">
        <Header onLoginClick={onLoginClick} />
        <div className="flex-1 flex items-center justify-center min-h-[300px] p-4">
        <div className="text-center p-8 bg-[var(--surface)] rounded-xl shadow-lg max-w-sm w-full">
          <FileText size={48} className="mx-auto mb-4 text-primary" />
          <h2 className="text-xl font-semibold mb-2 text-[var(--text)]">My Reports</h2>
          <p className="text-sm text-[var(--text-muted)] mb-5">Sign in to view your triage and wellness reports.</p>
          <button onClick={onLoginClick} className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors">
            <LogIn size={16} />
            Login / Register
          </button>
        </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col flex-1 min-h-0">
        <Header onLoginClick={onLoginClick} />
        <div className="flex-1 flex items-center justify-center p-8 text-[var(--text-muted)]">
          Loading your reports…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col flex-1 min-h-0">
        <Header onLoginClick={onLoginClick} />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-red-500">
          {error}
          {error.includes('log in') && (
            <button onClick={onLoginClick} className="mt-3 px-5 py-2.5 bg-primary text-white rounded-lg text-sm">
              Login
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <Header onLoginClick={onLoginClick} />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto pb-20 md:pb-8">
      <header className="mb-7">
        <h1 className="text-2xl font-semibold mb-1 text-[var(--text)]">My Reports</h1>
        <p className="text-sm text-[var(--text-muted)]">Your past triage and wellness check-in sessions.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Triage Sessions */}
        <section className="bg-[var(--surface)] rounded-xl p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-base font-medium mb-4 text-[var(--text)]">
            <Stethoscope size={18} />
            Triage Reports
          </h3>
          {triageSessions.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-2">No triage sessions yet.</p>
          ) : (
            <ul className="space-y-0">
              {triageSessions.map((s) => (
                <li key={s.session_id} className="py-4 border-b border-[var(--border)] last:border-0">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className={`px-2.5 py-1 rounded text-xs font-semibold ${
                      (s.severity || '').toLowerCase() === 'minor' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                      (s.severity || '').toLowerCase() === 'moderate' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' :
                      (s.severity || '').toLowerCase() === 'major' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                      'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                    }`}>
                      {s.severity || 'In progress'}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">{formatDate(s.created_at)}</span>
                  </div>
                  {s.summary && (
                    <p className="text-sm text-[var(--text-muted)] mt-2 line-clamp-2">{s.summary.slice(0, 120)}{s.summary.length > 120 ? '…' : ''}</p>
                  )}
                  {s.severity && (
                    <a
                      href={getReportUrl(s.session_id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-2 text-sm text-primary hover:underline"
                    >
                      <FileDown size={14} />
                      Download PDF
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Routine Sessions */}
        <section className="bg-[var(--surface)] rounded-xl p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-base font-medium mb-4 text-[var(--text)]">
            <CalendarCheck size={18} />
            Wellness Reports
          </h3>
          {routineSessions.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-2">No wellness check-ins yet.</p>
          ) : (
            <ul className="space-y-0">
              {routineSessions.map((s) => (
                <li key={s.session_id} className="py-4 border-b border-[var(--border)] last:border-0">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className="px-2.5 py-1 rounded text-xs font-semibold bg-primary/10 text-primary">
                      {s.wellness_score != null ? `${s.wellness_score}/100` : 'In progress'} {s.status && `— ${s.status}`}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">{formatDate(s.created_at)}</span>
                  </div>
                  {s.wellness_score != null && (
                    <a
                      href={getRoutineReportUrl(s.session_id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-2 text-sm text-primary hover:underline"
                    >
                      <FileDown size={14} />
                      Download PDF
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="flex gap-3 mt-7">
        <button onClick={() => navigate('/')} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--surface)] border border-[var(--border)] rounded-lg text-sm text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors">
          <Stethoscope size={16} />
          New Triage
        </button>
        <button onClick={() => navigate('/routine')} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--surface)] border border-[var(--border)] rounded-lg text-sm text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors">
          <CalendarCheck size={16} />
          New Check-in
        </button>
      </div>
      </div>
    </div>
  );
}

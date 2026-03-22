import React from 'react';
import { Lightbulb, AlertTriangle, CheckCircle, ShieldAlert, FileDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getRoutineReportUrl } from '../../api/routineApi';

const WELLNESS_CONFIG = {
  POOR:      { color: '#dc2626', bg: 'linear-gradient(135deg,#dc2626,#b91c1c)', label: 'Poor', sub: 'Your routine needs attention' },
  FAIR:      { color: '#d97706', bg: 'linear-gradient(135deg,#d97706,#b45309)', label: 'Fair', sub: 'Some areas need improvement' },
  GOOD:      { color: '#2563eb', bg: 'linear-gradient(135deg,#2563eb,#1d4ed8)', label: 'Good', sub: 'Keep up the good habits' },
  EXCELLENT: { color: '#16a34a', bg: 'linear-gradient(135deg,#16a34a,#15803d)', label: 'Excellent', sub: 'Outstanding wellness routine' },
};

export default function RoutineResult({ result, sessionId, onNewSession }) {
  const navigate = useNavigate();
  const config = WELLNESS_CONFIG[result.status] || WELLNESS_CONFIG.FAIR;
  const reportUrl = getRoutineReportUrl(sessionId);

  return (
    <div className="routine-result">
      {/* Score Header */}
      <div className="wellness-score-header">
        <div
          className="wellness-score-circle"
          style={{ borderColor: config.color, color: config.color }}
        >
          <span className="wellness-score-number">{result.wellness_score}</span>
          <span className="wellness-score-label">/ 100</span>
        </div>
        <div className="wellness-status" style={{ color: config.color }}>{config.label}</div>
        <div className="wellness-status-sub">{config.sub}</div>
      </div>

      {/* Highlights */}
      {result.highlights?.length > 0 && (
        <div className="result-section">
          <h4 className="result-section-title">Key Observations</h4>
          <ul className="highlights-list">
            {result.highlights.map((h, i) => (
              <li key={i} className="highlight-item">
                <span className="highlight-dot" style={{ background: config.color }} />
                {h}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tips */}
      {result.tips?.length > 0 && (
        <div className="result-section recommendation-box">
          <h4 className="result-section-title">
            <Lightbulb size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} />
            Today's Tips
          </h4>
          <ul className="tips-list">
            {result.tips.map((tip, i) => (
              <li key={i} className="tip-item">
                <CheckCircle size={13} style={{ color: config.color, flexShrink: 0, marginTop: 2 }} />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Triage Bridge */}
      {result.triage_suggested && (
        <div className="triage-bridge">
          <AlertTriangle size={18} style={{ color: '#dc2626', flexShrink: 0 }} />
          <p className="triage-bridge-text">
            Based on your responses, a full health check-in is recommended. Would you like to see a Triage Agent?
          </p>
          <button className="triage-bridge-btn" onClick={() => navigate('/')}>
            Start Triage →
          </button>
        </div>
      )}

      {/* Actions */}
      <div className="result-actions">
        <a
          href={reportUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="download-btn"
          style={{ background: config.bg }}
        >
          <FileDown size={15} />
          Download Wellness Report
        </a>
        {onNewSession && (
          <button className="new-session-btn" onClick={onNewSession}>
            Check In Again
          </button>
        )}
      </div>

      <div className="disclaimer">
        <ShieldAlert size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} />
        This wellness score is AI-generated and for informational purposes only.
      </div>
    </div>
  );
}

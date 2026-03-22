import React from 'react';
import { CheckCircle, AlertTriangle, AlertOctagon, FileDown, RefreshCw, ShieldAlert } from 'lucide-react';
import { getReportUrl } from '../../api/chatApi';

const SEVERITY_CONFIG = {
  MINOR: {
    color: '#16a34a',
    bg: 'linear-gradient(135deg, #16a34a, #15803d)',
    icon: <CheckCircle size={28} />,
    label: 'MINOR',
    subtitle: 'Home care advised',
  },
  MODERATE: {
    color: '#d97706',
    bg: 'linear-gradient(135deg, #d97706, #b45309)',
    icon: <AlertTriangle size={28} />,
    label: 'MODERATE',
    subtitle: 'Doctor visit recommended',
  },
  MAJOR: {
    color: '#dc2626',
    bg: 'linear-gradient(135deg, #dc2626, #b91c1c)',
    icon: <AlertOctagon size={28} />,
    label: 'MAJOR',
    subtitle: 'Urgent medical attention required',
  },
};

export default function SeverityResult({ severity, summary, recommendation, sessionId, onNewSession }) {
  const config = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.MODERATE;
  const reportUrl = getReportUrl(sessionId);

  return (
    <div className="severity-result" style={{ borderColor: config.color }}>
      {/* Badge */}
      <div className="severity-badge" style={{ background: config.bg }}>
        <span className="severity-icon">{config.icon}</span>
        <div className="severity-text">
          <span className="severity-label">{config.label}</span>
          <span className="severity-subtitle">{config.subtitle}</span>
        </div>
      </div>

      {/* Summary */}
      <div className="result-section">
        <h4 className="result-section-title">Assessment Summary</h4>
        <p className="result-text">{summary}</p>
      </div>

      {/* Recommendation */}
      <div className="result-section recommendation-box">
        <h4 className="result-section-title">Recommendation</h4>
        <p className="result-text">{recommendation}</p>
      </div>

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
          Download PDF Report
        </a>
        {onNewSession && (
          <button className="new-session-btn" onClick={onNewSession}>
            <RefreshCw size={14} />
            New Session
          </button>
        )}
      </div>

      {/* Disclaimer */}
      <div className="disclaimer">
        <ShieldAlert size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} />
        This AI assessment is for informational purposes only and does not replace professional medical advice.
        Always consult a qualified healthcare provider.
      </div>
    </div>
  );
}

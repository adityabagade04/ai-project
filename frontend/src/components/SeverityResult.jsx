import React from 'react';
import { getReportUrl } from '../api/chatApi';

const SEVERITY_CONFIG = {
  MINOR: {
    color: '#27ae60',
    bg: '#eafaf1',
    icon: '✅',
    label: 'MINOR',
    subtitle: 'Home care advised',
  },
  MODERATE: {
    color: '#f39c12',
    bg: '#fef9e7',
    icon: '⚠️',
    label: 'MODERATE',
    subtitle: 'Doctor visit recommended',
  },
  MAJOR: {
    color: '#e74c3c',
    bg: '#fdedec',
    icon: '🚨',
    label: 'MAJOR',
    subtitle: 'Urgent medical attention required',
  },
};

export default function SeverityResult({ severity, summary, recommendation, sessionId }) {
  const config = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.MODERATE;
  const reportUrl = getReportUrl(sessionId);

  return (
    <div className="severity-result" style={{ borderColor: config.color, background: config.bg }}>
      {/* Badge */}
      <div className="severity-badge" style={{ background: config.color }}>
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

      {/* PDF Download */}
      <a
        href={reportUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="download-btn"
        style={{ background: config.color }}
      >
        📄 Download PDF Report
      </a>

      {/* Disclaimer */}
      <p className="disclaimer">
        ⚕ This AI assessment is for informational purposes only and does not replace professional medical advice.
      </p>
    </div>
  );
}

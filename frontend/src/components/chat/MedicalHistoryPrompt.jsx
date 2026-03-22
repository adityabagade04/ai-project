import React, { useState, useRef } from 'react';
import { FileText, ChevronDown, ChevronUp, X, Upload } from 'lucide-react';

const MAX_FILES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPT = '.pdf,.jpg,.jpeg,.png';

export default function MedicalHistoryPrompt({ sessionId, onAttached, onSkip, apiType }) {
  const [expanded, setExpanded] = useState(false);
  const [medicalHistory, setMedicalHistory] = useState('');
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [attached, setAttached] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const chosen = Array.from(e.target.files || []);
    const valid = chosen.filter((f) => f.size <= MAX_FILE_SIZE).slice(0, MAX_FILES);
    setFiles((prev) => [...prev, ...valid].slice(0, MAX_FILES));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    const text = medicalHistory.trim();
    if (!text && files.length === 0) {
      onSkip?.();
      setExpanded(false);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const attachFn = apiType === 'routine'
        ? (await import('../../api/routineApi')).attachRoutineContext
        : (await import('../../api/chatApi')).attachMedicalContext;
      await attachFn(sessionId, text || null, files);
      setAttached(true);
      setExpanded(false);
      setTimeout(() => {
        onAttached?.();
      }, 2500);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to attach.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkip = () => {
    onSkip?.();
    setExpanded(false);
  };

  if (attached) {
    return (
      <div className="medical-history-prompt medical-history-confirm">
        <FileText size={16} />
        <span>Medical context added</span>
      </div>
    );
  }

  return (
    <div className="medical-history-prompt">
      <button
        type="button"
        className="medical-history-trigger"
        onClick={() => setExpanded(!expanded)}
      >
        <FileText size={18} />
        <span>Add previous medical history or documents? This will help the analysis.</span>
        {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {expanded && (
        <div className="medical-history-form">
          <textarea
            placeholder="Medical history (conditions, medications, allergies, past surgeries, etc.)"
            value={medicalHistory}
            onChange={(e) => setMedicalHistory(e.target.value)}
            rows={4}
            className="medical-history-textarea"
          />
          <div className="medical-history-upload">
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPT}
              multiple
              onChange={handleFileChange}
              id="medical-files"
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="medical-history-upload-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} />
              Add files (PDF, JPG, PNG — max 3, 5MB each)
            </button>
            {files.length > 0 && (
              <ul className="medical-history-files">
                {files.map((f, i) => (
                  <li key={i}>
                    <span>{f.name}</span>
                    <button type="button" onClick={() => removeFile(i)} aria-label="Remove">
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {error && <p className="medical-history-error">{error}</p>}
          <div className="medical-history-actions">
            <button
              type="button"
              className="medical-history-add-btn"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? 'Adding…' : 'Add to Session'}
            </button>
            <button type="button" className="medical-history-skip-btn" onClick={handleSkip}>
              Skip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

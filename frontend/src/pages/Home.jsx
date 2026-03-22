import React, { useState, useEffect } from 'react';
import ChatWindow from '../components/ChatWindow';
import OptionButtons from '../components/OptionButtons';
import InputBox from '../components/InputBox';
import SeverityResult from '../components/SeverityResult';
import { startSession, sendAnswer } from '../api/chatApi';

export default function Home() {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentOptions, setCurrentOptions] = useState([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isStarting, setIsStarting] = useState(true);

  // Start session on mount
  useEffect(() => {
    initSession();
  }, []);

  const initSession = async () => {
    try {
      setIsStarting(true);
      setError(null);
      const data = await startSession();
      setSessionId(data.session_id);
      setMessages([{ role: 'agent', content: data.question }]);
      setCurrentOptions(data.options || []);
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Failed to connect to MediAssist AI.';
      setError(msg);
    } finally {
      setIsStarting(false);
    }
  };

  const handleAnswer = async (answer) => {
    if (!sessionId || isThinking || isFinished) return;

    // Add user message immediately
    setMessages((prev) => [...prev, { role: 'user', content: answer }]);
    setCurrentOptions([]);
    setIsThinking(true);
    setError(null);

    try {
      const data = await sendAnswer(sessionId, answer);

      if (data.is_finished) {
        setIsFinished(true);
        setResult(data);
        setMessages((prev) => [
          ...prev,
          {
            role: 'agent',
            content: `Assessment complete. Your severity level has been determined. Please see the result below.`,
          },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: 'agent', content: data.question }]);
        setCurrentOptions(data.options || []);
      }
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Something went wrong. Please try again.';
      setError(msg);
    } finally {
      setIsThinking(false);
    }
  };

  const handleRestart = () => {
    setSessionId(null);
    setMessages([]);
    setCurrentOptions([]);
    setIsThinking(false);
    setIsFinished(false);
    setResult(null);
    setError(null);
    initSession();
  };

  if (isStarting) {
    return (
      <div className="app-container">
        <header className="app-header">
          <div className="header-inner">
            <span className="logo">⚕</span>
            <h1 className="app-title">MediAssist AI</h1>
          </div>
          <p className="header-subtitle">AI-Powered Medical Triage Assistant</p>
        </header>
        <div className="loading-screen">
          <div className="spinner" />
          <p>Connecting to MediAssist AI...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <span className="logo">⚕</span>
          <h1 className="app-title">MediAssist AI</h1>
          <button className="restart-btn" onClick={handleRestart} title="Start new session">
            ↺ New Session
          </button>
        </div>
        <p className="header-subtitle">AI-Powered Medical Triage Assistant — Initial Symptom Screening</p>
      </header>

      {/* Chat Area */}
      <main className="chat-area">
        <ChatWindow messages={messages} isThinking={isThinking} />

        {/* Error */}
        {error && (
          <div className="error-banner">
            ⚠️ {error}
            <button onClick={handleRestart} className="retry-btn">Retry</button>
          </div>
        )}

        {/* Result Card */}
        {isFinished && result && (
          <SeverityResult
            severity={result.severity}
            summary={result.summary}
            recommendation={result.recommendation}
            sessionId={sessionId}
          />
        )}

        {/* Input Area */}
        {!isFinished && (
          <div className="input-area">
            <OptionButtons
              options={currentOptions}
              onSelect={handleAnswer}
              disabled={isThinking}
            />
            <InputBox
              onSend={handleAnswer}
              disabled={isThinking}
              placeholder={currentOptions.length > 0 ? 'Or type your own answer...' : 'Type your answer here...'}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>⚕ MediAssist AI does not replace professional medical advice. Always consult a qualified healthcare provider.</p>
      </footer>
    </div>
  );
}

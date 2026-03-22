import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Save } from 'lucide-react';
import ChatWindow from '../components/chat/ChatWindow';
import OptionButtons from '../components/chat/OptionButtons';
import InputBox from '../components/chat/InputBox';
import MedicalHistoryPrompt from '../components/chat/MedicalHistoryPrompt';
import RoutineResult from '../components/routine/RoutineResult';
import Header from '../components/layout/Header';
import { startRoutineSession, sendRoutineAnswer } from '../api/routineApi';
import { useAuth } from '../context/AuthContext';

export default function RoutinePage({ onLoginClick }) {
  const { user } = useAuth();
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentOptions, setCurrentOptions] = useState([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isStarting, setIsStarting] = useState(true);
  const [medicalPromptDismissed, setMedicalPromptDismissed] = useState(false);

  useEffect(() => { initSession(); }, []);

  const initSession = async () => {
    setIsStarting(true);
    setError(null);
    setIsFinished(false);
    setResult(null);
    setMessages([]);
    setCurrentOptions([]);
    setMedicalPromptDismissed(false);
    try {
      const data = await startRoutineSession();
      setSessionId(data.session_id);
      setMessages([{ role: 'agent', content: data.question }]);
      setCurrentOptions(data.options || []);
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Failed to connect to RoutineCheck AI.';
      setError(msg);
    } finally {
      setIsStarting(false);
    }
  };

  const handleAnswer = async (answer) => {
    if (!sessionId || isThinking || isFinished) return;
    setMessages((prev) => [...prev, { role: 'user', content: answer }]);
    setCurrentOptions([]);
    setIsThinking(true);
    setError(null);
    try {
      const data = await sendRoutineAnswer(sessionId, answer);
      if (data.is_finished) {
        setIsFinished(true);
        setResult(data);
        setMessages((prev) => [
          ...prev,
          { role: 'agent', content: "Today's wellness check-in is complete. Your wellness report is ready below." },
        ]);
        if (!user) {
          toast('Login to track your wellness over time', {
            duration: 8000,
            icon: <Save size={15} />,
            action: { label: 'Login →', onClick: onLoginClick },
          });
        }
      } else {
        setMessages((prev) => [...prev, { role: 'agent', content: data.question }]);
        setCurrentOptions(data.options || []);
      }
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Something went wrong.';
      setError(msg);
    } finally {
      setIsThinking(false);
    }
  };

  if (isStarting) {
    return (
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <Header onLoginClick={onLoginClick} />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-[var(--text-muted)]">
          <div className="w-9 h-9 border-2 border-[var(--border)] border-t-primary rounded-full animate-spin" />
          <p>Starting daily check-in...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden pb-16 md:pb-0">
      <Header onRestart={initSession} onLoginClick={onLoginClick} />

      <ChatWindow messages={messages} isThinking={isThinking} />

      {error && (
        <div className="mx-4 sm:mx-6 mt-2.5 py-2.5 px-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center gap-2.5 text-sm shrink-0">
          <span className="flex-1">⚠️ {error}</span>
          <button onClick={initSession} className="px-3 py-1.5 rounded-md bg-red-500 text-white text-sm shrink-0">Retry</button>
        </div>
      )}

      {isFinished && result && (
        <RoutineResult result={result} sessionId={sessionId} onNewSession={initSession} />
      )}

      {!medicalPromptDismissed && sessionId && !isFinished && (
        <MedicalHistoryPrompt
          sessionId={sessionId}
          apiType="routine"
          onAttached={() => setMedicalPromptDismissed(true)}
          onSkip={() => setMedicalPromptDismissed(true)}
        />
      )}

      {!isFinished && (
        <div className="input-area shrink-0 px-4 sm:px-6 py-4 border-t border-[var(--border)] bg-[var(--surface)] space-y-3">
          <OptionButtons options={currentOptions} onSelect={handleAnswer} disabled={isThinking} />
          <InputBox
            onSend={handleAnswer}
            disabled={isThinking}
            placeholder={currentOptions.length > 0 ? 'Or type your own answer...' : 'Type your answer here...'}
          />
        </div>
      )}
    </div>
  );
}

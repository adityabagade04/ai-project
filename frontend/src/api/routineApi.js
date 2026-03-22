import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const getApi = () => {
  const token = localStorage.getItem('token');
  return axios.create({
    baseURL: API_URL,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
};

export const startRoutineSession = async () => {
  const res = await getApi().post('/api/routine/start');
  return res.data;
};

export const sendRoutineAnswer = async (sessionId, answer) => {
  const res = await getApi().post('/api/routine/answer', { session_id: sessionId, answer });
  return res.data;
};

export const getRoutineReportUrl = (sessionId) => {
  return `${API_URL}/api/routine/report/${sessionId}`;
};

export const getRoutineSessions = async () => {
  const res = await getApi().get('/api/routine/sessions');
  return res.data;
};

export const attachRoutineContext = async (sessionId, medicalHistory, files = []) => {
  const formData = new FormData();
  formData.append('session_id', sessionId);
  if (medicalHistory) formData.append('medical_history', medicalHistory);
  files.forEach((f) => formData.append('files', f));

  const token = localStorage.getItem('token');
  const config = {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
  const res = await axios.post(
    `${API_URL}/api/routine/attach-context`,
    formData,
    config
  );
  return res.data;
};

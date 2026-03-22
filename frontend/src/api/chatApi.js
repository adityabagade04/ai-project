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

export const startSession = async () => {
  const response = await getApi().post('/api/chat/start');
  return response.data;
};

export const sendAnswer = async (sessionId, answer) => {
  const response = await getApi().post('/api/chat/answer', {
    session_id: sessionId,
    answer,
  });
  return response.data;
};

export const getReportUrl = (sessionId) => {
  return `${API_URL}/api/chat/report/${sessionId}`;
};

export const getTriageSessions = async () => {
  const response = await getApi().get('/api/chat/sessions');
  return response.data;
};

export const attachMedicalContext = async (sessionId, medicalHistory, files = []) => {
  const formData = new FormData();
  formData.append('session_id', sessionId);
  if (medicalHistory) formData.append('medical_history', medicalHistory);
  files.forEach((f) => formData.append('files', f));

  const token = localStorage.getItem('token');
  const config = {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
  const response = await axios.post(
    `${API_URL}/api/chat/attach-context`,
    formData,
    config
  );
  return response.data;
};

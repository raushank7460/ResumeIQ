import api from './api';

export const analyzeResumeFile = async (file) => {
  const formData = new FormData();
  formData.append('resume', file);

  const { data } = await api.post('/resume/analyze', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
};

export const getResumeHistory = async () => {
  const { data } = await api.get('/resume/history');
  return data;
};

export const getResumeAnalysisById = async (id) => {
  const { data } = await api.get(`/resume/${id}`);
  return data;
};

export const deleteResumeAnalysis = async (id) => {
  const { data } = await api.delete(`/resume/${id}`);
  return data;
};

export const sendChatMessage = async (payload) => {
  const { data } = await api.post('/resume/chat', payload);
  return data;
};

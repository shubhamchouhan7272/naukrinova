import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://127.0.0.1:8000/api' : '/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export const jobsAPI = {
  getAllJobs: () => api.get('/jobs/'),
  getJobBySlug: (slug) => api.get(`/jobs/${slug}/`),
  createJob: (data) => api.post('/jobs/', data),
  updateJob: (slug, data) => api.put(`/jobs/${slug}/`, data),
  deleteJob: (slug) => api.delete(`/jobs/${slug}/`),
};

export const admitCardsAPI = {
  getAllAdmitCards: () => api.get('/admit-cards/'),
  getAdmitCardById: (id) => api.get(`/admit-cards/${id}/`),
  createAdmitCard: (data) => api.post('/admit-cards/', data),
  updateAdmitCard: (id, data) => api.put(`/admit-cards/${id}/`, data),
  deleteAdmitCard: (id) => api.delete(`/admit-cards/${id}/`),
};

export const resultsAPI = {
  getAllResults: () => api.get('/results/'),
  getResultById: (id) => api.get(`/results/${id}/`),
  createResult: (data) => api.post('/results/', data),
  updateResult: (id, data) => api.put(`/results/${id}/`, data),
  deleteResult: (id) => api.delete(`/results/${id}/`),
};

export default api;

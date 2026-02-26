import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Assignment API
export const assignmentAPI = {
  getAll: () => api.get('/assignments'),
  getById: (id) => api.get(`/assignments/${id}`),
  getSchema: (id) => api.get(`/assignments/${id}/schema`),
};

// Query API
export const queryAPI = {
  execute: (query, assignmentId) => 
    api.post('/queries/execute', { query, assignmentId }),
  validate: (query) => 
    api.post('/queries/validate', { query }),
};

// Hint API
export const hintAPI = {
  generate: (assignmentId, userQuery, attemptCount) =>
    api.post('/hints/generate', { assignmentId, userQuery, attemptCount }),
  explainError: (error) =>
    api.post('/hints/explain-error', { error }),
};

// User API (optional)
export const userAPI = {
  saveAttempt: (userId, assignmentId, query, result, isCorrect) =>
    api.post('/users/save-attempt', { userId, assignmentId, query, result, isCorrect }),
  getAttempts: (userId, assignmentId) =>
    api.get(`/users/${userId}/attempts/${assignmentId}`),
};

export default api;

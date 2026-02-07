import api from './api';

export const orderSessionService = {
  // Get all order sessions
  getSessions: async (params = {}) => {
    return await api.get('/order-sessions', { params });
  },

  // Get single session with all orders
  getSession: async (sessionId) => {
    return await api.get(`/order-sessions/${sessionId}`);
  },

  // Complete a session (kasir only)
  completeSession: async (sessionId) => {
    return await api.post(`/order-sessions/${sessionId}/complete`);
  },

  // Get session receipt PDF
  getReceipt: (sessionId) => {
    return api.get(`/order-sessions/${sessionId}/receipt`, {
      responseType: 'blob', // Important for PDF download
    });
  },
};

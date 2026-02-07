import api from "./api";

export const paymentService = {
  // Get all payments for an order
  getOrderPayments: (orderId) => {
    return api.get(`/orders/${orderId}/payments`);
  },

  // Create payment for an order
  createPayment: (orderId, data) => {
    return api.post(`/orders/${orderId}/payments`, data);
  },

  // Bulk payment for all unpaid orders in a session
  createBulkPayment: (data) => {
    // Expected data: { session_id, payment_method, amount, reference_number, notes }
    return api.post("/payments/bulk", data);
  },

  // Legacy endpoints (if still needed)
  getPayments: (params = {}) => {
    return api.get("/payments", { params });
  },

  getPaymentById: (id) => {
    return api.get(`/payments/${id}`);
  },

  updatePayment: (id, data) => {
    return api.put(`/payments/${id}`, data);
  },

  deletePayment: (id) => {
    return api.delete(`/payments/${id}`);
  },
};

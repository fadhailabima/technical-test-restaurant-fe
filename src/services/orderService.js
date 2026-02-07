import api from "./api";

export const orderService = {
  getOrders: (params = {}) => {
    return api.get("/orders", { params });
  },

  getOrderById: (id) => {
    return api.get(`/orders/${id}`);
  },

  createOrder: (data) => {
    return api.post("/orders/open", data);
  },

  addOrderItems: (orderId, item) => {
    return api.post(`/orders/${orderId}/items`, item);
  },

  updateOrder: (id, data) => {
    return api.put(`/orders/${id}`, data);
  },

  deleteOrder: (id) => {
    return api.delete(`/orders/${id}`);
  },

  updateOrderStatus: (id, status) => {
    console.log('updateOrderStatus called with:', { id, status });
    return api.patch(`/orders/${id}/status`, 
      { status },
      {
        headers: {
          'Content-Type': 'application/json',
        }
      }
    );
  },

  getReceipt: (id) => {
    return api.get(`/orders/${id}/receipt`, {
      responseType: 'blob', // Important for PDF download
    });
  },
};

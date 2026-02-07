import api from "./api";

export const menuService = {
  getMenus: async (params = {}) => {
    const response = await api.get("/menus", { params });
    return response.data;
  },

  getMenu: async (id) => {
    const response = await api.get(`/menus/${id}`);
    return response.data;
  },

  createMenu: async (formData) => {
    const response = await api.post("/menus", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  updateMenu: async (id, formData) => {
    const response = await api.post(`/menus/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  deleteMenu: async (id) => {
    const response = await api.delete(`/menus/${id}`);
    return response.data;
  },
};

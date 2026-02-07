import api from "./api";

export const reportService = {
  // NEW: Real-time Dashboard
  getDashboard: () => {
    return api.get("/reports/dashboard");
  },

  // Staff Dashboard (Pelayan & Kasir)
  getStaffDashboard: () => {
    return api.get("/reports/staff-dashboard");
  },

  // 1. Daily Sales Report - Total orders & revenue per hari
  getDailySales: (date) => {
    return api.get("/reports/daily-sales", { params: { date } });
  },

  // 2. Best Sellers - Menu terlaris
  getBestSellers: (params = {}) => {
    return api.get("/reports/best-sellers", { params });
  },

  // 3. Revenue Report - Revenue per period
  getRevenue: (params = {}) => {
    return api.get("/reports/revenue", { params });
  },

  // 4. Staff Performance - Performance pelayan & kasir
  getStaffPerformance: (params = {}) => {
    return api.get("/reports/staff-performance", { params });
  },

  // 5. Category Analysis - Sales per category
  getCategoryAnalysis: (params = {}) => {
    return api.get("/reports/category-analysis", { params });
  },

  // 6. Summary Report - Quick overview
  getSummary: () => {
    return api.get("/reports/summary");
  },
};


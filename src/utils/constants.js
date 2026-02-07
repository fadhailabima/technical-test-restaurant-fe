/**
 * Application-wide constants
 */

// Order Status
export const ORDER_STATUS = {
  OPEN: "open",
  PREPARING: "preparing",
  READY: "ready",
  SERVED: "served",
  CANCELLED: "cancelled",
};

export const ORDER_STATUS_LABELS = {
  [ORDER_STATUS.OPEN]: "Baru",
  [ORDER_STATUS.PREPARING]: "Dimasak",
  [ORDER_STATUS.READY]: "Siap",
  [ORDER_STATUS.SERVED]: "Diantar",
  [ORDER_STATUS.CANCELLED]: "Dibatalkan",
};

export const ORDER_STATUS_COLORS = {
  [ORDER_STATUS.OPEN]: "info",
  [ORDER_STATUS.PREPARING]: "warning",
  [ORDER_STATUS.READY]: "success",
  [ORDER_STATUS.SERVED]: "default",
  [ORDER_STATUS.CANCELLED]: "error",
};

// Payment Status
export const PAYMENT_STATUS = {
  UNPAID: "unpaid",
  PARTIAL: "partial",
  PAID: "paid",
};

export const PAYMENT_STATUS_LABELS = {
  [PAYMENT_STATUS.UNPAID]: "Belum Bayar",
  [PAYMENT_STATUS.PARTIAL]: "Sebagian",
  [PAYMENT_STATUS.PAID]: "Lunas",
};

export const PAYMENT_STATUS_COLORS = {
  [PAYMENT_STATUS.UNPAID]: "error",
  [PAYMENT_STATUS.PARTIAL]: "warning",
  [PAYMENT_STATUS.PAID]: "success",
};

// Session Status
export const SESSION_STATUS = {
  ACTIVE: "active",
  COMPLETED: "completed",
};

export const SESSION_STATUS_LABELS = {
  [SESSION_STATUS.ACTIVE]: "Aktif",
  [SESSION_STATUS.COMPLETED]: "Selesai",
};

// Table Status
export const TABLE_STATUS = {
  AVAILABLE: "available",
  OCCUPIED: "occupied",
  RESERVED: "reserved",
};

export const TABLE_STATUS_LABELS = {
  [TABLE_STATUS.AVAILABLE]: "Tersedia",
  [TABLE_STATUS.OCCUPIED]: "Terisi",
  [TABLE_STATUS.RESERVED]: "Dipesan",
};

export const TABLE_STATUS_COLORS = {
  [TABLE_STATUS.AVAILABLE]: "success",
  [TABLE_STATUS.OCCUPIED]: "error",
  [TABLE_STATUS.RESERVED]: "warning",
};

// Payment Methods
export const PAYMENT_METHODS = {
  CASH: "cash",
  CARD: "card",
  QRIS: "qris",
  GOPAY: "gopay",
  OVO: "ovo",
  DANA: "dana",
};

export const PAYMENT_METHOD_LABELS = {
  [PAYMENT_METHODS.CASH]: "Cash",
  [PAYMENT_METHODS.CARD]: "Kartu Kredit/Debit",
  [PAYMENT_METHODS.QRIS]: "QRIS",
  [PAYMENT_METHODS.GOPAY]: "GoPay",
  [PAYMENT_METHODS.OVO]: "OVO",
  [PAYMENT_METHODS.DANA]: "DANA",
};

// User Roles
export const USER_ROLES = {
  ADMIN: "Admin",
  KASIR: "Kasir",
  PELAYAN: "Pelayan",
  KOKI: "Koki",
};

// Menu Categories
export const MENU_CATEGORIES = {
  MAKANAN: "Makanan",
  MINUMAN: "Minuman",
  DESSERT: "Dessert",
  SNACK: "Snack",
};

// Report Periods
export const REPORT_PERIODS = {
  WEEK: "week",
  MONTH: "month",
  YEAR: "year",
};

export const REPORT_PERIOD_LABELS = {
  [REPORT_PERIODS.WEEK]: "Minggu Ini",
  [REPORT_PERIODS.MONTH]: "Bulan Ini",
  [REPORT_PERIODS.YEAR]: "Tahun Ini",
};

// API Response Messages
export const SUCCESS_MESSAGES = {
  CREATE: "Data berhasil ditambahkan",
  UPDATE: "Data berhasil diperbarui",
  DELETE: "Data berhasil dihapus",
  PAYMENT: "Pembayaran berhasil diproses",
};

export const ERROR_MESSAGES = {
  NETWORK: "Terjadi kesalahan jaringan",
  SERVER: "Terjadi kesalahan server",
  VALIDATION: "Data yang dimasukkan tidak valid",
  UNAUTHORIZED: "Anda tidak memiliki akses",
  NOT_FOUND: "Data tidak ditemukan",
};

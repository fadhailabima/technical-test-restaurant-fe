/**
 * Format number to Indonesian Rupiah currency
 * @param {number|string} value - The value to format
 * @param {boolean} withPrefix - Whether to include "Rp" prefix
 * @returns {string} Formatted currency string
 */
export const formatRupiah = (value, withPrefix = true) => {
  if (!value && value !== 0) return withPrefix ? "Rp 0" : "0";
  const number = parseFloat(value);
  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(number);
  return withPrefix ? `Rp ${formatted}` : formatted;
};

/**
 * Parse Rupiah string to number
 * @param {string} value - The formatted currency string
 * @returns {number} Parsed number
 */
export const parseRupiah = (value) => {
  if (!value) return 0;
  return parseFloat(value.toString().replace(/[^0-9]/g, ""));
};

/**
 * Format date to Indonesian locale
 * @param {Date|string} date - The date to format
 * @param {object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted date string
 */
export const formatDate = (date, options = {}) => {
  if (!date) return "-";
  const defaultOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  return new Date(date).toLocaleDateString("id-ID", {
    ...defaultOptions,
    ...options,
  });
};

/**
 * Format time to Indonesian locale
 * @param {Date|string} date - The date to format
 * @returns {string} Formatted time string
 */
export const formatTime = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

/**
 * Format date and time to Indonesian locale
 * @param {Date|string} date - The date to format
 * @returns {string} Formatted datetime string
 */
export const formatDateTime = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Truncate text with ellipsis
 * @param {string} text - The text to truncate
 * @param {number} maxLength - Maximum length before truncation
 * @returns {string} Truncated text
 */
export const truncateText = (text, maxLength = 50) => {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};

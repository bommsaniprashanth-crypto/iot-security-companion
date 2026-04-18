/**
 * Unified API Configuration
 * Use environment variables for production flexibility.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  API_URL: `${API_BASE_URL}/api`,
  SOCKET_URL: API_BASE_URL,
};

export default API_CONFIG;

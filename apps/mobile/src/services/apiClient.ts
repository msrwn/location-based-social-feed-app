import axios from 'axios';
import { Platform } from 'react-native';

// Use 10.0.2.2 for Android emulator to access localhost, or actual IP for devices
const BASE_URL = Platform.select({
  ios: 'http://localhost:3000/api',
  android: 'http://10.0.2.2:3000/api',
});

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized (force logout)
      // This is a bit tricky to access store from here directly without circular deps
      // but we can at least clear storage.
      console.warn('Unauthorized request, potentially expired session');
    }
    return Promise.reject(error);
  }
);

export default apiClient;

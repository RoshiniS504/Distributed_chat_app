import axios from "axios";
import * as SecureStore from 'expo-secure-store';
import config from "../constants/config";

const api = axios.create({
  baseURL: config.API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add Interceptor for Auth Header
api.interceptors.request.use(
  async (config) => {
    const userInfo = await SecureStore.getItemAsync("userInfo");
    if (userInfo) {
      const { token } = JSON.parse(userInfo);
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;

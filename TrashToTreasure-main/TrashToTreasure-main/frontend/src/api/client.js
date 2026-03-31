import axios from 'axios';
import { Platform } from 'react-native';

// Use localhost for web, LAN IP for mobile devices
const BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost:8000/api'
  : 'http://192.168.29.121:8000/api';
const api = axios.create({ baseURL: BASE_URL });

api.setToken = (token) => {
  if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  else delete api.defaults.headers.common['Authorization'];
};

export default api;

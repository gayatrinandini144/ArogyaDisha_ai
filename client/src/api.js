import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 60000,
});

export const errMsg = (e) => {
  if (e?.response?.data?.message) return e.response.data.message;
  if (!e?.response) return 'Can’t reach the server. The free server may be waking up, so wait about 30 seconds and try again.';
  return 'Something went wrong on the server. Please try again.';
};

export default api;


import axios from 'axios';

export const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('staffToken');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      localStorage.getItem('staffToken')
    ) {
      localStorage.removeItem('staffToken');
      localStorage.removeItem('staffUser');
    }

    return Promise.reject(error);
  }
);

const customerStatusMessages = {
  INVALID_PIN_FORMAT: 'Enter the 4-digit group PIN.',
  INVALID_PIN: 'That group PIN is incorrect. Check it and try again.',
  LOCKED: 'Too many incorrect PIN attempts. Please wait before trying again.',
  TABLE_UNAVAILABLE: 'This table QR is no longer active. Ask staff for a current QR code.',
  NO_ACTIVE_SESSION: 'Scan the table QR again before joining or creating a group.',
  TOO_MANY_GROUPS: 'This table has reached its active group limit.',
  TOO_MANY_EMPTY_GROUPS:
    'This table has too many empty groups. Place an order in an existing group or ask staff for help.',
};

export const msg = (error) => {
  const data = error?.response?.data;
  const statusMessage = customerStatusMessages[data?.Status];

  if (statusMessage && data?.AttemptsLeft != null) {
    return `${statusMessage} (${data.AttemptsLeft} attempts left.)`;
  }

  return (
    statusMessage ||
    data?.message ||
    data?.Status ||
    error?.message ||
    'Something went wrong'
  );
};

// Cloudflare R2 image upload helper
export async function uploadRestaurantImage(file, folder = 'misc') {
  const form = new FormData();

  form.append('image', file);
  form.append('folder', folder);

  const { data } = await api.post('/admin/upload', form);

  return data;
}

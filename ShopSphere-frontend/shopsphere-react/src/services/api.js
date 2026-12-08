import axios from 'axios';
import { API } from '../config';
import { clearAuth, loadAuth } from '../utils/authStorage';

// One axios client per backend service. Every request carries the login token and the user id:
//   Authorization: Bearer <token>   (User/Order services)
//   X-User-Id: <id>                 (Cart service finds the cart by it)
// A request marked { skipAuth: true } (login, register) carries neither.
function createClient(baseURL) {
  const client = axios.create({ baseURL, timeout: 15000 });

  client.interceptors.request.use(config => {
    if (!config.skipAuth) {
      const auth = loadAuth();
      if (auth) {
        config.headers.Authorization = 'Bearer ' + auth.token;
        config.headers['X-User-Id'] = String(auth.user.id);
      }
    }
    return config;
  });

  client.interceptors.response.use(
    response => response,
    error => {
      // a rejected token: forget the login and tell the app (AuthContext listens)
      if (error.response?.status === 401 && !error.config?.skipAuth && loadAuth()) {
        clearAuth();
        window.dispatchEvent(new Event('auth:expired'));
      }
      return Promise.reject(error);
    }
  );
  return client;
}

export const productApi = createClient(API.product);
export const userApi = createClient(API.user);
export const cartApi = createClient(API.cart);
export const orderApi = createClient(API.order);

// Turns any failed call into one readable line.
// The services answer {"error":"..."} or {"error":"Invalid request","fields":{"name":"must not be blank"}}.
export function errorMessage(error) {
  if (!error.response) return 'Cannot reach the server. Is the service running?';
  const data = error.response.data;
  if (data && typeof data === 'object') {
    if (data.fields) return Object.entries(data.fields).map(([k, v]) => `${k}: ${v}`).join('; ');
    if (data.error) return data.error;
    if (data.message) return data.message;
  }
  return `Request failed (${error.response.status})`;
}

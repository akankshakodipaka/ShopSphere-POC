import { userApi } from './api';

const data = res => res.data;

// ---- AuthController ----
// login answers { token, tokenType, expiresInSeconds, user:{id,name,email,phone,role,active,createdAt} }
export const login = (email, password) =>
  userApi.post('/v1/loginUser', { email, password }, { skipAuth: true }).then(data);
// body: { name, email, password, phone }  (phone may be null). Always creates a CUSTOMER.
export const register = body => userApi.post('/v1/registerUser', body, { skipAuth: true }).then(data);

// ---- UserController ----
export const getUser = id => userApi.get(`/users/${id}`).then(data);
export const updateProfile = (id, body) => userApi.put(`/users/${id}`, body).then(data);            // { name, phone }
export const changePassword = (id, body) => userApi.put(`/users/${id}/password`, body).then(data);  // { currentPassword, newPassword }
export const listUsers = role => userApi.get('/users', { params: role ? { role } : {} }).then(data);
export const createAdmin = body => userApi.post('/users/admins', body).then(data);                  // same fields as register
export const setUserActive = (id, active) => userApi.put(`/users/${id}/status`, { active }).then(data);

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as userService from '../services/userService';
import { clearAuth, loadAuth, saveAuth, updateStoredUser } from '../utils/authStorage';

// Who is logged in, for every page. The login is kept in localStorage (see utils/authStorage.js).
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => loadAuth());
  const user = auth ? auth.user : null;

  // api.js fires this event when a service rejects the token (expired or invalid)
  useEffect(() => {
    const onExpired = () => setAuth(null);
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  const login = useCallback(async (email, password) => {
    const result = await userService.login(email, password);
    saveAuth(result);
    setAuth(loadAuth());
    return result.user;
  }, []);

  const logout = useCallback(() => {
    clearAuth();
    setAuth(null);
  }, []);

  // after the profile is edited
  const updateUser = useCallback(updated => {
    updateStoredUser(updated);
    setAuth(loadAuth());
  }, []);

  const value = useMemo(() => ({
    user,
    login,
    logout,
    updateUser,
    isLoggedIn: !!user,
    isCustomer: user?.role === 'CUSTOMER',
    isAdmin: user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN',
    isSuperAdmin: user?.role === 'SUPER_ADMIN'
  }), [user, login, logout, updateUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

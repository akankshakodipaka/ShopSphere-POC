// The login answer is kept in this browser (localStorage) as one item.
// Shape: { token, user: {id,name,email,phone,role,active,createdAt}, expiresAt (ms) }
const KEY = 'shopsphere.auth';

export function saveAuth(login) {
  try {
    localStorage.setItem(KEY, JSON.stringify({
      token: login.token,
      user: login.user,
      expiresAt: Date.now() + login.expiresInSeconds * 1000
    }));
  } catch { /* storage blocked: the user simply stays logged out */ }
}

// Returns the saved login, or null if there is none or it has expired
export function loadAuth() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const auth = JSON.parse(raw);
    if (!auth.token || Date.now() > auth.expiresAt) {
      localStorage.removeItem(KEY);
      return null;
    }
    return auth;
  } catch { return null; }
}

export function clearAuth() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}

// After the profile is edited, keep the stored user up to date
export function updateStoredUser(user) {
  const auth = loadAuth();
  if (!auth) return;
  try { localStorage.setItem(KEY, JSON.stringify({ ...auth, user })); } catch { /* ignore */ }
}

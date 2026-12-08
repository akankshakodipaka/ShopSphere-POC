// Login page: POST the email and password to the User service, keep the token, go to the right page

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);

if (params.get('registered')) showMsg('Account created. Please log in.', 'success');

// Where to go after login: the page the user wanted (?next=...), else by role
function target(role) {
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN';
  const next = params.get('next');
  // only same-site paths (so a crafted link cannot send the user to another website),
  // and admin pages only for admins
  if (next && next.startsWith('/') && !next.startsWith('//') && (isAdmin || !next.startsWith('/admin'))) {
    return next;
  }
  return isAdmin ? '/admin/products' : '/shop';
}

$('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    // the last "true" = do not send any old token with this call
    const login = await Api.post(UserRoutes.login,
      { email: $('email').value.trim(), password: $('password').value }, true);
    Auth.save(login);                       // keeps token + user in the browser
    location.href = target(login.user.role);
  } catch (err) { showMsg(err.message, 'error'); }
});

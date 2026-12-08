// Register page: creates a CUSTOMER account in the User service, then goes to the login page

const $ = id => document.getElementById(id);

$('regForm').addEventListener('submit', async e => {
  e.preventDefault();
  if ($('password').value !== $('confirm').value) {
    showMsg('Passwords do not match', 'error');
    return;
  }
  const phone = $('phone').value.trim();
  const body = {
    name: $('name').value.trim(),
    email: $('email').value.trim(),
    password: $('password').value,
    phone: phone === '' ? null : phone      // an empty text would fail the phone rule; null is allowed
  };
  try {
    await Api.post(UserRoutes.register, body, true);
    location.href = '/login?registered=1';
  } catch (err) { showMsg(err.message, 'error'); }
});

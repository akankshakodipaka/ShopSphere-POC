// Shared helper used by every page.
//  - Api:    fetch wrapper (adds the login token, turns errors into readable messages)
//  - Routes: every Product service path in ONE place
//  - Auth:   who is logged in (token kept in the browser)
//  - renderNav: fills the right side of the top bar depending on who is logged in

const USER_SERVICE = 'http://localhost:8081';   // the User service (login, register)

const Api = {
  // Adds the token of the logged-in user. noAuth = true for login/register (they must not carry a token).
  headers(noAuth) {
    const h = { 'Content-Type': 'application/json' };
    const t = noAuth ? null : Auth.token();
    if (t) h['Authorization'] = 'Bearer ' + t;
    return h;
  },

  // method: GET/POST/PUT, url: '/v1/..' (or a full address), body: object or undefined
  async call(method, url, body, noAuth) {
    let res;
    try {
      res = await fetch(url, {
        method,
        headers: this.headers(noAuth),
        body: body === undefined ? undefined : JSON.stringify(body)
      });
    } catch (e) {
      throw new Error('Cannot reach the server. Is the service running?');
    }
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    // a rejected token (expired or invalid) -> log out and ask to log in again
    if (res.status === 401 && !noAuth && Auth.token()) Auth.sessionExpired();
    if (!res.ok) throw new Error(Api.errorText(res.status, data));
    return data;
  },

  get(url)                  { return this.call('GET', url); },
  post(url, body, noAuth)   { return this.call('POST', url, body, noAuth); },
  put(url, body)            { return this.call('PUT', url, body); },

  // Sends a file as multipart form-data. The browser sets the Content-Type itself
  // (it must include the boundary), so we remove our JSON one.
  async upload(url, file) {
    const h = this.headers();
    delete h['Content-Type'];
    const form = new FormData();
    form.append('file', file);          // name "file" = @RequestParam("file") in the controller
    let res;
    try {
      res = await fetch(url, { method: 'POST', headers: h, body: form });
    } catch (e) {
      throw new Error('Cannot reach the server. Is the Product service running?');
    }
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (res.status === 401 && Auth.token()) Auth.sessionExpired();
    if (!res.ok) throw new Error(Api.errorText(res.status, data));
    return data;
  },

  // Turns {"error":"..."} or {"error":"Invalid request","fields":{...}} into one line of text
  errorText(status, data) {
    if (!data) return 'Request failed (' + status + ')';
    if (data.fields) {
      return Object.entries(data.fields).map(([k, v]) => k + ': ' + v).join('; ');
    }
    return data.error || data.message || ('Request failed (' + status + ')');
  },

  // Builds a query string and skips empty values: qs({name:'a', min:''}) -> '?name=a'
  qs(params) {
    const p = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) p.append(k, v);
    });
    const s = p.toString();
    return s ? '?' + s : '';
  }
};

// ---- All endpoint paths of the Product service, in ONE place ----
const Routes = {
  // CategoryController
  categories:     '/v1/getCategoryDetails',                         // GET ?activeOnly=
  createCategory: '/v1/createCategory',                             // POST
  updateCategory: id => '/v1/updateCategoryById/' + id,             // PUT
  categoryStatus: id => '/v1/UpdateCategoryStatusById/' + id,       // PUT {active}

  // SubCategoryController
  subCategories:     '/v1/getSubCategoryDetails',                       // GET ?categoryId=&activeOnly=
  createSubCategory: '/v1/createSubCategory',                           // POST
  updateSubCategory: id => '/v1/updateSubCategoriesById/' + id,         // PUT
  subCategoryStatus: id => '/v1/updateSubCategoriesStatusById/' + id,   // PUT {active}

  // ProductController
  products:      '/v1/getProductDetails',                           // GET search
  allProducts:   '/v1/getAllProducts',                              // GET (admin)
  product:       id => '/v1/getProductById/' + id,                  // GET
  createProduct: '/v1/createProduct',                               // POST
  updateProduct: id => '/v1/updateProductById/' + id,               // PUT
  productStatus: id => '/v1/updateProductStatusById/' + id,         // PUT {active}

  // ProductImageController
  uploadImage: id => '/v1/uploadProductImage/' + id,                // POST multipart (admin)
  imageFile:   id => '/v1/getProductImage/' + id                    // GET the picture itself
};

// User service paths (a different address: port 8081)
const UserRoutes = {
  register: USER_SERVICE + '/v1/registerUser',    // POST {name,email,password,phone}
  login:    USER_SERVICE + '/v1/loginUser'        // POST {email,password} -> {token,tokenType,expiresInSeconds,user}
};

// ---- Who is logged in ----
// The login answer is kept in this browser (localStorage). Note: localStorage belongs to one address,
// so a login made on localhost:8082 is not seen by pages on another port.
const Auth = {
  save(login) {
    try {
      localStorage.setItem('token', login.token);
      localStorage.setItem('user', JSON.stringify(login.user));
      localStorage.setItem('expiresAt', String(Date.now() + login.expiresInSeconds * 1000));
    } catch (e) { /* storage blocked: the user simply stays logged out */ }
  },
  clear() {
    try { ['token', 'user', 'expiresAt'].forEach(k => localStorage.removeItem(k)); } catch (e) { /* ignore */ }
  },
  // the token, or null if there is none or it has expired
  token() {
    try {
      const t = localStorage.getItem('token');
      if (!t) return null;
      if (Date.now() > Number(localStorage.getItem('expiresAt') || 0)) { Auth.clear(); return null; }
      return t;
    } catch (e) { return null; }
  },
  user() {
    if (!Auth.token()) return null;
    try { return JSON.parse(localStorage.getItem('user')); } catch (e) { return null; }
  },
  isAdmin() {
    const u = Auth.user();
    return !!u && (u.role === 'ADMIN' || u.role === 'SUPER_ADMIN');
  },
  logout() {
    Auth.clear();
    location.href = '/shop';
  },
  sessionExpired() {
    Auth.clear();
    location.href = '/login?next=' + encodeURIComponent(location.pathname);
  },
  // For admin pages: not an admin -> go to the login page and come back afterwards. Returns true if allowed.
  requireAdmin() {
    if (Auth.isAdmin()) return true;
    location.replace('/login?next=' + encodeURIComponent(location.pathname));
    return false;
  }
};

// ---- Top bar (right side) ----
function renderNav() {
  const slot = document.getElementById('navRight');
  if (!slot) return;
  const u = Auth.user();
  let html = '';
  if (!u) {
    html = '<a href="/login">Login</a><a href="/register">Register</a>';
  } else {
    if (Auth.isAdmin()) {
      html += '<span class="muted-light">Admin:</span>' +
          '<a href="/admin/categories">Categories</a><a href="/admin/products">Products</a>';
    }
    html += '<span class="muted-light">Hi, ' + esc(u.name) + '</span><a href="#" id="logoutLink">Logout</a>';
  }
  slot.innerHTML = html;
  slot.querySelectorAll('a[href]').forEach(a => {
    if (a.getAttribute('href') === location.pathname) a.classList.add('on');   // underline the current page
  });
  const out = document.getElementById('logoutLink');
  if (out) out.addEventListener('click', e => { e.preventDefault(); Auth.logout(); });
}
document.addEventListener('DOMContentLoaded', renderNav);

// ---- small helpers ----

// Escapes text before putting it into innerHTML (stops HTML injection from product names)
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Shows a message in <div id="msg">. type: 'error' or 'success'
function showMsg(text, type) {
  const box = document.getElementById('msg');
  box.innerHTML = text ? '<div class="alert ' + type + '">' + esc(text) + '</div>' : '';
  if (text && type === 'success') setTimeout(() => { box.innerHTML = ''; }, 3000);
}

function money(v) { return '₹' + Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 }); }

// Fills a <select> with options. items: [{id,name}], first: text of the empty option (or null)
function fillSelect(select, items, first, selected) {
  select.innerHTML = (first !== null ? '<option value="">' + esc(first) + '</option>' : '') +
      items.map(i => '<option value="' + i.id + '">' + esc(i.name) + '</option>').join('');
  if (selected !== undefined && selected !== null) select.value = String(selected);
}
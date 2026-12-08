// Admin page: add / edit products (with a picture chosen from the computer), activate / deactivate

const $ = id => document.getElementById(id);
const MAX_BYTES = 2 * 1024 * 1024;   // keep in step with spring.servlet.multipart.max-file-size
let products = [];

async function init() {
  try {
    const cats = await Api.get(Routes.categories + '?activeOnly=true');
    fillSelect($('pCategory'), cats, 'Select category');
    fillSelect($('pSub'), [], 'Select sub-category');
    await loadProducts();
  } catch (e) { showMsg(e.message, 'error'); }
}

// Sub-category list depends on the chosen category. 'selected' is used when editing.
async function loadSubs(categoryId, selected) {
  if (!categoryId) { fillSelect($('pSub'), [], 'Select sub-category'); return; }
  const subs = await Api.get(Routes.subCategories + Api.qs({ categoryId, activeOnly: true }));
  fillSelect($('pSub'), subs, 'Select sub-category', selected);
}

async function loadProducts() {
  products = await Api.get(Routes.allProducts);
  $('rows').innerHTML = products.map(p => `
    <tr>
      <td>${p.imageUrl ? '<img class="thumb" src="' + esc(p.imageUrl) + '" alt="" onerror="this.remove()">' : ''}</td>
      <td>${p.id}</td>
      <td>${esc(p.name)}</td>
      <td>${esc(p.categoryName)} › ${esc(p.subCategoryName)}</td>
      <td>${money(p.price)}</td>
      <td>${p.stock}</td>
      <td><span class="badge ${p.active ? 'ok' : 'off'}">${p.active ? 'Active' : 'Inactive'}</span></td>
      <td><div class="row">
        <button class="small outline" data-act="edit" data-id="${p.id}">Edit</button>
        <button class="small ${p.active ? 'danger' : ''}" data-act="toggle" data-id="${p.id}">
          ${p.active ? 'Deactivate' : 'Activate'}</button>
      </div></td>
    </tr>`).join('') || '<tr><td colspan="8">No products yet.</td></tr>';
}

// ---- picture preview ----
function showPreview(src) {
  $('pPreview').innerHTML = src ? '<img src="' + esc(src) + '" alt="preview">' : 'No image';
}

// When a file is chosen: check it here first (type and size), then show a preview
$('pFile').addEventListener('change', () => {
  const f = $('pFile').files[0];
  if (!f) { showPreview($('pImage').value); return; }
  if (!f.type.startsWith('image/')) {
    showMsg('Please choose an image file', 'error');
    $('pFile').value = '';
    return;
  }
  if (f.size > MAX_BYTES) {
    showMsg('Image is too big. Maximum size is 2 MB', 'error');
    $('pFile').value = '';
    return;
  }
  showMsg('', '');
  showPreview(URL.createObjectURL(f));   // preview straight from the computer, nothing is sent yet
});

function resetForm() {
  $('prodForm').reset();       // also clears the file box
  $('pId').value = '';
  $('pImage').value = '';      // a hidden box is not cleared by reset()
  showPreview('');
  fillSelect($('pSub'), [], 'Select sub-category');
  $('formTitle').textContent = 'New product';
}

$('pCategory').addEventListener('change', () => {
  loadSubs($('pCategory').value).catch(e => showMsg(e.message, 'error'));
});

// Save:
//   1. POST (new) or PUT (edit) the product, which gives us the product id
//   2. if a picture was chosen: upload it for that id, then PUT the product again with the picture's address
$('prodForm').addEventListener('submit', async e => {
  e.preventDefault();
  const file = $('pFile').files[0];
  const body = {
    subCategoryId: Number($('pSub').value),
    name: $('pName').value.trim(),
    description: $('pDesc').value.trim(),
    price: Number($('pPrice').value),
    stock: Number($('pStock').value),
    imageUrl: $('pImage').value.trim()      // the old picture's address when editing, else ''
  };
  const id = $('pId').value;
  try {
    const saved = id
        ? await Api.put(Routes.updateProduct(id), body)
        : await Api.post(Routes.createProduct, body);

    if (file) {
      try {
        await Api.upload(Routes.uploadImage(saved.id), file);
        // ?v=time makes the browser load the new picture instead of an old cached one
        body.imageUrl = Routes.imageFile(saved.id) + '?v=' + Date.now();
        await Api.put(Routes.updateProduct(saved.id), body);
      } catch (err) {
        showMsg('Product saved, but the image was not saved: ' + err.message, 'error');
        resetForm();
        await loadProducts();
        return;
      }
    }
    showMsg('Product saved', 'success');
    resetForm();
    await loadProducts();
  } catch (err) { showMsg(err.message, 'error'); }
});
$('pReset').addEventListener('click', resetForm);

$('rows').addEventListener('click', async e => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  const p = products.find(x => x.id === Number(b.dataset.id));
  try {
    if (b.dataset.act === 'toggle') {
      await Api.put(Routes.productStatus(p.id), { active: !p.active });
      await loadProducts();
    } else {
      // Edit: copy the row into the form (category first, then its sub-categories)
      $('pId').value = p.id;
      $('pName').value = p.name;
      $('pDesc').value = p.description || '';
      $('pPrice').value = p.price;
      $('pStock').value = p.stock;
      $('pFile').value = '';
      $('pImage').value = p.imageUrl || '';
      showPreview(p.imageUrl);
      $('pCategory').value = String(p.categoryId);
      await loadSubs(p.categoryId, p.subCategoryId);
      $('formTitle').textContent = 'Edit product #' + p.id;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  } catch (err) { showMsg(err.message, 'error'); }
});

// Only an admin may use this page; anyone else is sent to the login page
if (Auth.requireAdmin()) init();
// Admin page: manage categories and sub-categories

const $ = id => document.getElementById(id);
let categories = [];   // all categories (active and inactive) with their sub-categories
let subs = [];         // all sub-categories

async function load() {
  try {
    categories = await Api.get(Routes.categories + '?activeOnly=false');
    subs = await Api.get(Routes.subCategories + '?activeOnly=false');
    drawCategories();
    drawSubs();
    // Only active categories can receive new sub-categories
    fillSelect($('subCategory'), categories.filter(c => c.active), null);
  } catch (e) { showMsg(e.message, 'error'); }
}

function statusBadge(active) {
  return '<span class="badge ' + (active ? 'ok' : 'off') + '">' + (active ? 'Active' : 'Inactive') + '</span>';
}

function drawCategories() {
  $('catRows').innerHTML = categories.map(c => `
    <tr>
      <td>${esc(c.name)}</td>
      <td>${esc(c.description)}</td>
      <td>${statusBadge(c.active)}</td>
      <td><div class="row">
        <button class="small outline" data-act="editCat" data-id="${c.id}">Edit</button>
        <button class="small ${c.active ? 'danger' : ''}" data-act="toggleCat" data-id="${c.id}">
          ${c.active ? 'Deactivate' : 'Activate'}</button>
      </div></td>
    </tr>`).join('') || '<tr><td colspan="4">No categories yet.</td></tr>';
}

function drawSubs() {
  $('subRows').innerHTML = subs.map(s => `
    <tr>
      <td>${esc(s.name)}</td>
      <td>${esc(s.categoryName)}</td>
      <td>${esc(s.description)}</td>
      <td>${statusBadge(s.active)}</td>
      <td><div class="row">
        <button class="small outline" data-act="editSub" data-id="${s.id}">Edit</button>
        <button class="small ${s.active ? 'danger' : ''}" data-act="toggleSub" data-id="${s.id}">
          ${s.active ? 'Deactivate' : 'Activate'}</button>
      </div></td>
    </tr>`).join('') || '<tr><td colspan="5">No sub-categories yet.</td></tr>';
}

// ---- category form ----
function resetCat() {
  $('catId').value = ''; $('catName').value = ''; $('catDesc').value = '';
  $('catTitle').textContent = 'New category';
}

$('catForm').addEventListener('submit', async e => {
  e.preventDefault();
  const body = { name: $('catName').value.trim(), description: $('catDesc').value.trim() };
  const id = $('catId').value;
  try {
    if (id) await Api.put(Routes.updateCategory(id), body);
    else await Api.post(Routes.createCategory, body);
    showMsg('Category saved', 'success');
    resetCat();
    await load();
  } catch (err) { showMsg(err.message, 'error'); }
});
$('catReset').addEventListener('click', resetCat);

// ---- sub-category form ----
function resetSub() {
  $('subId').value = ''; $('subName').value = ''; $('subDesc').value = '';
  $('subTitle').textContent = 'New sub-category';
}

$('subForm').addEventListener('submit', async e => {
  e.preventDefault();
  const body = {
    categoryId: Number($('subCategory').value),
    name: $('subName').value.trim(),
    description: $('subDesc').value.trim()
  };
  const id = $('subId').value;
  try {
    if (id) await Api.put(Routes.updateSubCategory(id), body);
    else await Api.post(Routes.createSubCategory, body);
    showMsg('Sub-category saved', 'success');
    resetSub();
    await load();
  } catch (err) { showMsg(err.message, 'error'); }
});
$('subReset').addEventListener('click', resetSub);

// ---- table buttons (Edit / Activate / Deactivate) ----
async function onAction(e) {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  const id = Number(b.dataset.id);
  try {
    if (b.dataset.act === 'editCat') {
      // copy the row into the form
      const c = categories.find(x => x.id === id);
      $('catId').value = c.id; $('catName').value = c.name; $('catDesc').value = c.description || '';
      $('catTitle').textContent = 'Edit category #' + c.id;
      $('catName').focus();
    } else if (b.dataset.act === 'editSub') {
      const s = subs.find(x => x.id === id);
      $('subId').value = s.id; $('subName').value = s.name; $('subDesc').value = s.description || '';
      $('subCategory').value = String(s.categoryId);
      $('subTitle').textContent = 'Edit sub-category #' + s.id;
      $('subName').focus();
    } else if (b.dataset.act === 'toggleCat') {
      const c = categories.find(x => x.id === id);
      await Api.put(Routes.categoryStatus(id), { active: !c.active });
      await load();
    } else if (b.dataset.act === 'toggleSub') {
      const s = subs.find(x => x.id === id);
      await Api.put(Routes.subCategoryStatus(id), { active: !s.active });
      await load();
    }
  } catch (err) { showMsg(err.message, 'error'); }
}
$('catRows').addEventListener('click', onAction);
$('subRows').addEventListener('click', onAction);

// Only an admin may use this page; anyone else is sent to the login page
if (Auth.requireAdmin()) load();
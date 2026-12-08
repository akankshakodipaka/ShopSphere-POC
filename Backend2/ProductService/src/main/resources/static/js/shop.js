// Shop page: search filters + product cards + details pop-up

const $ = id => document.getElementById(id);

// Fill the category list, then show all products
async function init() {
  try {
    const cats = await Api.get(Routes.categories + '?activeOnly=true');
    fillSelect($('fCategory'), cats, 'All categories');
    await search();
  } catch (e) { showMsg(e.message, 'error'); }
}

// When a category is picked, load only its sub-categories
async function onCategoryChange() {
  const id = $('fCategory').value;
  if (!id) { fillSelect($('fSub'), [], 'All sub-categories'); return; }
  try {
    const subs = await Api.get(Routes.subCategories + Api.qs({ categoryId: id, activeOnly: true }));
    fillSelect($('fSub'), subs, 'All sub-categories');
  } catch (e) { showMsg(e.message, 'error'); }
}

async function search() {
  showMsg('', '');
  const url = Routes.products + Api.qs({
    name: $('fName').value.trim(),
    categoryId: $('fCategory').value,
    subCategoryId: $('fSub').value,
    minPrice: $('fMin').value,
    maxPrice: $('fMax').value
  });
  try {
    render(await Api.get(url));
  } catch (e) { showMsg(e.message, 'error'); }
}

function render(products) {
  $('count').textContent = '(' + products.length + ')';
  if (!products.length) {
    $('grid').innerHTML = '<p class="muted">No products found.</p>';
    return;
  }
  $('grid').innerHTML = products.map(p => `
    <div class="pcard">
      ${imageBox(p, '')}
      <strong>${esc(p.name)}</strong>
      <p class="muted">${esc(p.categoryName)} › ${esc(p.subCategoryName)}</p>
      <p class="price">${money(p.price)}</p>
      ${stockBadge(p.stock)}
      <button class="small outline" data-id="${p.id}">View details</button>
    </div>`).join('');
}

function imageBox(p, extra) {
  return '<div class="img ' + extra + '">' +
    (p.imageUrl ? '<img src="' + esc(p.imageUrl) + '" alt="' + esc(p.name) + '" onerror="this.remove()">' : 'No image') +
    '</div>';
}

function stockBadge(stock) {
  if (stock <= 0) return '<span class="badge off">Out of stock</span>';
  if (stock <= 5) return '<span class="badge low">Only ' + stock + ' left</span>';
  return '<span class="badge ok">In stock</span>';
}

// "View details" -> GET /products/{id}
async function openDetails(id) {
  try {
    const p = await Api.get(Routes.product(id));
    $('dlgBody').innerHTML = `
      ${imageBox(p, 'big')}
      <h3 style="margin-top:12px">${esc(p.name)}</h3>
      <p class="muted">${esc(p.categoryName)} › ${esc(p.subCategoryName)}</p>
      <p class="price">${money(p.price)}</p>
      <p>${esc(p.description || 'No description.')}</p>
      ${stockBadge(p.stock)}`;
    $('dlg').showModal();
  } catch (e) { showMsg(e.message, 'error'); }
}

// ---- events ----
$('btnSearch').addEventListener('click', search);
$('btnClear').addEventListener('click', () => {
  ['fName', 'fMin', 'fMax', 'fCategory'].forEach(i => { $(i).value = ''; });
  fillSelect($('fSub'), [], 'All sub-categories');
  search();
});
$('fCategory').addEventListener('change', onCategoryChange);
$('fName').addEventListener('keydown', e => { if (e.key === 'Enter') search(); });
$('grid').addEventListener('click', e => {
  const b = e.target.closest('button[data-id]');
  if (b) openDetails(b.dataset.id);
});
$('dlgClose').addEventListener('click', () => $('dlg').close());

init();

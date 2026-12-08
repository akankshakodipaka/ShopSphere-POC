import { useCallback, useEffect, useState } from 'react';
import Field from '../../components/Field';
import PageState from '../../components/PageState';
import ProductImage from '../../components/ProductImage';
import { ActiveBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../services/api';
import * as ps from '../../services/productService';
import { money } from '../../utils/format';
import { maxLen, positiveNumber, required, validate, wholeNumberMin0 } from '../../utils/validators';

const BLANK = { id: null, categoryId: '', subCategoryId: '', name: '', description: '', price: '', stock: '', imageUrl: '' };
const RULES = {
  categoryId: [required('Category')],
  subCategoryId: [required('Sub-category')],
  name: [required('Name'), maxLen('Name', 150)],
  price: [positiveNumber('Price')],
  stock: [wholeNumberMin0('Stock')]
};

// "Delete" in the Product service is a soft delete: the product is switched to inactive and hidden from the shop.
export default function AdminProducts() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subs, setSubs] = useState([]);
  const [form, setForm] = useState(BLANK);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([ps.getAllProducts(), ps.getCategories(false)]);
      setProducts([...p].sort((a, b) => b.id - a.id));
      setCategories(c);
      setError('');
    } catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!form.categoryId) { setSubs([]); return; }
    ps.getSubCategories({ categoryId: form.categoryId, activeOnly: false }).then(setSubs).catch(() => setSubs([]));
  }, [form.categoryId]);

  const set = name => e => setForm(f => ({ ...f, [name]: e.target.value, ...(name === 'categoryId' ? { subCategoryId: '' } : {}) }));

  const startNew = () => { setForm(BLANK); setFile(null); setErrors({}); setShowForm(true); };
  const startEdit = p => {
    setForm({ id: p.id, categoryId: String(p.categoryId), subCategoryId: String(p.subCategoryId), name: p.name,
      description: p.description || '', price: String(p.price), stock: String(p.stock), imageUrl: p.imageUrl || '' });
    setFile(null); setErrors({}); setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const cancel = () => { setShowForm(false); setForm(BLANK); setFile(null); };

  const onFile = e => {
    const f = e.target.files[0];
    if (f && !f.type.startsWith('image/')) { toast.error('Please choose an image file'); e.target.value = ''; return; }
    if (f && f.size > 2 * 1024 * 1024) { toast.error('The image must be 2 MB or smaller'); e.target.value = ''; return; }
    setFile(f || null);
  };

  // 1) save the product  2) if a picture was chosen: upload it for that id, then save the product again with its address
  const submit = async e => {
    e.preventDefault();
    const found = validate(form, RULES);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    const body = {
      subCategoryId: Number(form.subCategoryId), name: form.name.trim(), description: form.description.trim(),
      price: Number(form.price), stock: Number(form.stock), imageUrl: form.imageUrl
    };
    try {
      const saved = form.id ? await ps.updateProduct(form.id, body) : await ps.createProduct(body);
      if (file) {
        await ps.uploadImage(saved.id, file);
        await ps.updateProduct(saved.id, { ...body, imageUrl: ps.imagePathFor(saved.id) + '?v=' + Date.now() });
      }
      toast.success(form.id ? 'Product updated' : 'Product created');
      cancel();
      await load();
    } catch (err) { toast.error(errorMessage(err)); }
    finally { setSaving(false); }
  };

  const toggle = async p => {
    try { await ps.setProductActive(p.id, !p.active); toast.success(p.active ? 'Product deactivated' : 'Product activated'); await load(); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <>
      <div className="row between"><h1>Products</h1>{!showForm && <button onClick={startNew}>+ Add product</button>}</div>

      {showForm && (
        <form className="card" onSubmit={submit} noValidate>
          <h3>{form.id ? `Edit product #${form.id}` : 'New product'}</h3>
          <div className="form-grid">
            <Field as="select" label="Category" value={form.categoryId} onChange={set('categoryId')} error={errors.categoryId}>
              <option value="">Select category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}{c.active ? '' : ' (inactive)'}</option>)}
            </Field>
            <Field as="select" label="Sub-category" value={form.subCategoryId} onChange={set('subCategoryId')} error={errors.subCategoryId} disabled={!form.categoryId}>
              <option value="">Select sub-category</option>
              {subs.map(s => <option key={s.id} value={s.id}>{s.name}{s.active ? '' : ' (inactive)'}</option>)}
            </Field>
            <Field label="Name" value={form.name} onChange={set('name')} error={errors.name} />
            <Field label="Price" type="number" min="0" step="0.01" value={form.price} onChange={set('price')} error={errors.price} />
            <Field label="Stock" type="number" min="0" step="1" value={form.stock} onChange={set('stock')} error={errors.stock} />
            <Field label="Picture (max 2 MB)" type="file" accept="image/*" onChange={onFile} />
          </div>
          <Field as="textarea" rows="3" label="Description" value={form.description} onChange={set('description')} />
          {form.imageUrl && !file && <div className="thumb-preview"><ProductImage product={{ name: form.name, imageUrl: form.imageUrl }} /></div>}
          {file && <p className="muted">New picture: {file.name}</p>}
          <div className="row">
            <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save product'}</button>
            <button type="button" className="outline" onClick={cancel}>Cancel</button>
          </div>
        </form>
      )}

      <PageState loading={loading} error={error}>
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Picture</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th /></tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td className="thumb-cell"><ProductImage product={p} /></td>
                  <td>{p.name}</td>
                  <td>{p.categoryName} › {p.subCategoryName}</td>
                  <td>{money(p.price)}</td>
                  <td>{p.stock}</td>
                  <td><ActiveBadge active={p.active} /></td>
                  <td className="actions">
                    <button className="small outline" onClick={() => startEdit(p)}>Edit</button>
                    <button className={'small ' + (p.active ? 'danger' : '')} onClick={() => toggle(p)}>{p.active ? 'Delete' : 'Activate'}</button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan="7" className="muted">No products yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </PageState>
    </>
  );
}

import { useCallback, useEffect, useState } from 'react';
import Field from '../../components/Field';
import PageState from '../../components/PageState';
import { ActiveBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../services/api';
import * as ps from '../../services/productService';
import { maxLen, required, validate } from '../../utils/validators';

const CAT_RULES = { name: [required('Name'), maxLen('Name', 100)] };
const SUB_RULES = { categoryId: [required('Category')], name: [required('Name'), maxLen('Name', 100)] };

export default function AdminCategories() {
  const toast = useToast();
  const [cats, setCats] = useState([]);
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cat, setCat] = useState({ id: null, name: '', description: '' });
  const [sub, setSub] = useState({ id: null, categoryId: '', name: '', description: '' });
  const [catErr, setCatErr] = useState({});
  const [subErr, setSubErr] = useState({});

  const load = useCallback(async () => {
    try {
      const [c, s] = await Promise.all([ps.getCategories(false), ps.getSubCategories({ activeOnly: false })]);
      setCats(c); setSubs(s); setError('');
    } catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const saveCat = async e => {
    e.preventDefault();
    const found = validate(cat, CAT_RULES); setCatErr(found);
    if (Object.keys(found).length) return;
    const body = { name: cat.name.trim(), description: cat.description.trim() };
    try {
      if (cat.id) await ps.updateCategory(cat.id, body); else await ps.createCategory(body);
      toast.success(cat.id ? 'Category updated' : 'Category created');
      setCat({ id: null, name: '', description: '' }); await load();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const saveSub = async e => {
    e.preventDefault();
    const found = validate(sub, SUB_RULES); setSubErr(found);
    if (Object.keys(found).length) return;
    const body = { categoryId: Number(sub.categoryId), name: sub.name.trim(), description: sub.description.trim() };
    try {
      if (sub.id) await ps.updateSubCategory(sub.id, body); else await ps.createSubCategory(body);
      toast.success(sub.id ? 'Sub-category updated' : 'Sub-category created');
      setSub({ id: null, categoryId: '', name: '', description: '' }); await load();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const toggle = async (fn, item, label) => {
    try { await fn(item.id, !item.active); toast.success(`${label} ${item.active ? 'deactivated' : 'activated'}`); await load(); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  const catName = id => cats.find(c => c.id === id)?.name || id;

  return (
    <>
      <h1>Categories</h1>
      <PageState loading={loading} error={error}>
        <div className="two-col">
          <div>
            <form className="card" onSubmit={saveCat} noValidate>
              <h3>{cat.id ? `Edit category #${cat.id}` : 'New category'}</h3>
              <Field label="Name" value={cat.name} onChange={e => setCat(c => ({ ...c, name: e.target.value }))} error={catErr.name} />
              <Field label="Description" value={cat.description} onChange={e => setCat(c => ({ ...c, description: e.target.value }))} />
              <div className="row">
                <button type="submit">Save category</button>
                {cat.id && <button type="button" className="outline" onClick={() => setCat({ id: null, name: '', description: '' })}>Cancel</button>}
              </div>
            </form>
            <div className="card table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Status</th><th /></tr></thead>
                <tbody>
                  {cats.map(c => (
                    <tr key={c.id}>
                      <td>{c.name}<br /><span className="muted">{c.description}</span></td>
                      <td><ActiveBadge active={c.active} /></td>
                      <td className="actions">
                        <button className="small outline" onClick={() => setCat({ id: c.id, name: c.name, description: c.description || '' })}>Edit</button>
                        <button className={'small ' + (c.active ? 'danger' : '')} onClick={() => toggle(ps.setCategoryActive, c, 'Category')}>{c.active ? 'Delete' : 'Activate'}</button>
                      </td>
                    </tr>
                  ))}
                  {cats.length === 0 && <tr><td colSpan="3" className="muted">No categories yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <form className="card" onSubmit={saveSub} noValidate>
              <h3>{sub.id ? `Edit sub-category #${sub.id}` : 'New sub-category'}</h3>
              <Field as="select" label="Category" value={sub.categoryId} onChange={e => setSub(s => ({ ...s, categoryId: e.target.value }))} error={subErr.categoryId}>
                <option value="">Select category</option>
                {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Field>
              <Field label="Name" value={sub.name} onChange={e => setSub(s => ({ ...s, name: e.target.value }))} error={subErr.name} />
              <Field label="Description" value={sub.description} onChange={e => setSub(s => ({ ...s, description: e.target.value }))} />
              <div className="row">
                <button type="submit">Save sub-category</button>
                {sub.id && <button type="button" className="outline" onClick={() => setSub({ id: null, categoryId: '', name: '', description: '' })}>Cancel</button>}
              </div>
            </form>
            <div className="card table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Category</th><th>Status</th><th /></tr></thead>
                <tbody>
                  {subs.map(s => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.categoryName || catName(s.categoryId)}</td>
                      <td><ActiveBadge active={s.active} /></td>
                      <td className="actions">
                        <button className="small outline" onClick={() => setSub({ id: s.id, categoryId: String(s.categoryId), name: s.name, description: s.description || '' })}>Edit</button>
                        <button className={'small ' + (s.active ? 'danger' : '')} onClick={() => toggle(ps.setSubCategoryActive, s, 'Sub-category')}>{s.active ? 'Delete' : 'Activate'}</button>
                      </td>
                    </tr>
                  ))}
                  {subs.length === 0 && <tr><td colSpan="4" className="muted">No sub-categories yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageState>
    </>
  );
}

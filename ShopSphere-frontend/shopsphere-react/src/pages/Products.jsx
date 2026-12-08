import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Field from '../components/Field';
import PageState from '../components/PageState';
import ProductCard from '../components/ProductCard';
import { errorMessage } from '../services/api';
import { getCategories, getSubCategories, searchProducts } from '../services/productService';

// Filters live in the address bar (?name=..&categoryId=..) so a search can be shared or refreshed.
// The Product service has no sort option, so sorting is done here on the list it returns.
const SORTS = {
  newest: { label: 'Newest first', fn: (a, b) => b.id - a.id },
  priceAsc: { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  priceDesc: { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  nameAsc: { label: 'Name: A to Z', fn: (a, b) => a.name.localeCompare(b.name) }
};

export default function Products() {
  const [params, setParams] = useSearchParams();
  const applied = {
    name: params.get('name') || '',
    categoryId: params.get('categoryId') || '',
    subCategoryId: params.get('subCategoryId') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || ''
  };
  const [form, setForm] = useState(applied);
  const [sort, setSort] = useState('newest');
  const [categories, setCategories] = useState([]);
  const [subs, setSubs] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const key = params.toString();

  useEffect(() => { getCategories(true).then(setCategories).catch(() => {}); }, []);

  // sub-categories follow the chosen category
  useEffect(() => {
    if (!form.categoryId) { setSubs([]); return; }
    getSubCategories({ categoryId: form.categoryId, activeOnly: true }).then(setSubs).catch(() => setSubs([]));
  }, [form.categoryId]);

  // load the products whenever the applied filters (address bar) change
  useEffect(() => {
    setForm(applied);
    setLoading(true);
    setError('');
    searchProducts(applied)
      .then(setProducts)
      .catch(e => setError(errorMessage(e)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const sorted = useMemo(() => [...products].sort(SORTS[sort].fn), [products, sort]);
  const set = name => e => setForm(f => ({ ...f, [name]: e.target.value, ...(name === 'categoryId' ? { subCategoryId: '' } : {}) }));

  const apply = e => {
    e.preventDefault();
    const next = {};
    Object.entries(form).forEach(([k, v]) => { if (v !== '') next[k] = v; });
    setParams(next);
  };
  const reset = () => setParams({});

  return (
    <>
      <h1>Shop</h1>
      <form className="card filters" onSubmit={apply}>
        <Field label="Search" placeholder="Product name" value={form.name} onChange={set('name')} />
        <Field as="select" label="Category" value={form.categoryId} onChange={set('categoryId')}>
          <option value="">All categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Field>
        <Field as="select" label="Sub-category" value={form.subCategoryId} onChange={set('subCategoryId')} disabled={!form.categoryId}>
          <option value="">All</option>
          {subs.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Field>
        <Field label="Min price" type="number" min="0" value={form.minPrice} onChange={set('minPrice')} />
        <Field label="Max price" type="number" min="0" value={form.maxPrice} onChange={set('maxPrice')} />
        <div className="row end">
          <button type="submit">Search</button>
          <button type="button" className="outline" onClick={reset}>Clear</button>
        </div>
      </form>

      <div className="row between">
        <p className="muted">{loading ? '' : `${sorted.length} product${sorted.length === 1 ? '' : 's'} found`}</p>
        <label className="inline">Sort by{' '}
          <select value={sort} onChange={e => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
        </label>
      </div>

      <PageState loading={loading} error={error}>
        {sorted.length === 0
          ? <div className="card narrow"><p>No products match your search.</p></div>
          : <div className="grid">{sorted.map(p => <ProductCard key={p.id} product={p} />)}</div>}
      </PageState>
    </>
  );
}

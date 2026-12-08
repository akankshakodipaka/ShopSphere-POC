import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageState from '../components/PageState';
import ProductCard from '../components/ProductCard';
import { errorMessage } from '../services/api';
import { getCategories, searchProducts } from '../services/productService';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getCategories(true), searchProducts({})])
      .then(([c, p]) => { setCategories(c); setProducts(p.slice(0, 8)); })
      .catch(e => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero">
        <h1>Everything you need, in one place</h1>
        <p>Browse our catalogue, add items to your cart and check out in a few steps.</p>
        <Link className="btn" to="/products">Shop now</Link>
      </section>

      <PageState loading={loading} error={error}>
        {categories.length > 0 && (
          <>
            <h2>Shop by category</h2>
            <div className="chips">
              {categories.map(c => <Link key={c.id} className="chip" to={`/products?categoryId=${c.id}`}>{c.name}</Link>)}
            </div>
          </>
        )}
        <h2>Latest products</h2>
        {products.length === 0
          ? <p className="muted">No products are available yet.</p>
          : <div className="grid">{products.map(p => <ProductCard key={p.id} product={p} />)}</div>}
      </PageState>
    </>
  );
}

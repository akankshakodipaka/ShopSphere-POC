import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageState from '../components/PageState';
import ProductImage from '../components/ProductImage';
import { StockBadge } from '../components/StatusBadge';
import useAddToCart from '../hooks/useAddToCart';
import { errorMessage } from '../services/api';
import { getProduct } from '../services/productService';
import { money } from '../utils/format';

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { add, addingId, canShop } = useAddToCart();

  useEffect(() => {
    setLoading(true);
    setError('');
    getProduct(id)
      .then(p => { setProduct(p); setQty(1); })
      .catch(e => setError(e.response?.status === 404 ? 'This product is not available.' : errorMessage(e)))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <PageState loading={loading} error={error}>
      {product && (
        <>
          <p><Link to="/products">‹ Back to shop</Link></p>
          <div className="detail">
            <ProductImage product={product} big />
            <div>
              <h1>{product.name}</h1>
              <p className="muted">{product.categoryName} › {product.subCategoryName}</p>
              <p className="price big">{money(product.price)}</p>
              <StockBadge stock={product.stock} />
              <p className="desc">{product.description || 'No description.'}</p>
              {canShop && product.stock > 0 && (
                <div className="row">
                  <label className="inline">Quantity{' '}
                    <input type="number" min="1" max={product.stock} value={qty} style={{ width: 80 }}
                      onChange={e => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))} />
                  </label>
                  <button disabled={addingId === product.id} onClick={() => add(product, qty)}>
                    {addingId === product.id ? 'Adding...' : 'Add to cart'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </PageState>
  );
}

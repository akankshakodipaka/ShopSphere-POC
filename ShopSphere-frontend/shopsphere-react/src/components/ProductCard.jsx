import { Link } from 'react-router-dom';
import useAddToCart from '../hooks/useAddToCart';
import { money } from '../utils/format';
import ProductImage from './ProductImage';
import { StockBadge } from './StatusBadge';

export default function ProductCard({ product }) {
  const { add, addingId, canShop } = useAddToCart();
  const soldOut = product.stock <= 0;

  return (
    <div className="pcard">
      <Link to={`/products/${product.id}`}><ProductImage product={product} /></Link>
      <Link to={`/products/${product.id}`} className="pname">{product.name}</Link>
      <p className="muted">{product.categoryName} › {product.subCategoryName}</p>
      <p className="price">{money(product.price)}</p>
      <StockBadge stock={product.stock} />
      <div className="row">
        <Link className="btn small outline" to={`/products/${product.id}`}>View details</Link>
        {canShop && (
          <button className="small" disabled={soldOut || addingId === product.id} onClick={() => add(product)}>
            {soldOut ? 'Out of stock' : addingId === product.id ? 'Adding...' : 'Add to cart'}
          </button>
        )}
      </div>
    </div>
  );
}

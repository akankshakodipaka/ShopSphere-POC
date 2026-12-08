import { useState } from 'react';
import { imageSrc } from '../services/productService';

// The product picture, or a grey "No image" box if there is none or it cannot be loaded
export default function ProductImage({ product, big = false }) {
  const [failed, setFailed] = useState(false);
  const src = imageSrc(product.imageUrl);
  return (
    <div className={'img' + (big ? ' big' : '')}>
      {src && !failed
        ? <img src={src} alt={product.name} onError={() => setFailed(true)} />
        : 'No image'}
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageState from '../components/PageState';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../services/api';
import { money } from '../utils/format';

export default function Cart() {
  const { cart, loading, error, updateQuantity, removeItem, clear } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  // run a cart change; show the service's message if it refuses (for example not enough stock)
  const run = async (fn, okMessage) => {
    setBusy(true);
    try { await fn(); if (okMessage) toast.success(okMessage); }
    catch (e) { toast.error(errorMessage(e)); }
    finally { setBusy(false); }
  };

  return (
    <>
      <h1>Your cart</h1>
      <PageState loading={loading && cart.items.length === 0} error={error}>
        {cart.items.length === 0 ? (
          <div className="card narrow"><p>Your cart is empty.</p><Link className="btn" to="/products">Continue shopping</Link></div>
        ) : (
          <div className="two-col">
            <div className="card table-wrap">
              <table>
                <thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th /></tr></thead>
                <tbody>
                  {cart.items.map(i => (
                    <tr key={i.productId}>
                      <td><Link to={`/products/${i.productId}`}>{i.productName}</Link></td>
                      <td>{money(i.price)}</td>
                      <td>
                        <div className="qty">
                          <button className="small outline" disabled={busy || i.quantity <= 1}
                            onClick={() => run(() => updateQuantity(i.productId, i.quantity - 1))}>−</button>
                          <span>{i.quantity}</span>
                          <button className="small outline" disabled={busy}
                            onClick={() => run(() => updateQuantity(i.productId, i.quantity + 1))}>+</button>
                        </div>
                      </td>
                      <td>{money(i.subtotal)}</td>
                      <td><button className="small danger" disabled={busy}
                        onClick={() => run(() => removeItem(i.productId), 'Item removed')}>Remove</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <aside className="card summary">
              <h3>Order summary</h3>
              <p className="row between"><span>Items</span><strong>{cart.itemCount}</strong></p>
              <p className="row between"><span>Total</span><strong className="price">{money(cart.total)}</strong></p>
              <button disabled={busy} onClick={() => navigate('/checkout')}>Proceed to checkout</button>
              <button className="outline" disabled={busy} onClick={() => run(clear, 'Cart cleared')}>Clear cart</button>
            </aside>
          </div>
        )}
      </PageState>
    </>
  );
}

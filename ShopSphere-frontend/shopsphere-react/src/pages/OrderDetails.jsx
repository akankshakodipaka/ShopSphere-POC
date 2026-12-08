import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageState from '../components/PageState';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../services/api';
import { cancelOrder, getOrder } from '../services/orderService';
import { dateTime, money } from '../utils/format';
import { CUSTOMER_CAN_CANCEL } from '../utils/orderStatus';

export default function OrderDetails() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    setLoading(true);
    getOrder(id)
      .then(o => {
        // a customer may only open their own orders
        if (!isAdmin && o.userId !== user.id) setError('You cannot view this order.');
        else setOrder(o);
      })
      .catch(e => setError(e.response?.status === 404 ? 'Order not found.' : errorMessage(e)))
      .finally(() => setLoading(false));
  }, [id, isAdmin, user.id]);

  const cancel = async () => {
    setCancelling(true);
    try { setOrder(await cancelOrder(id)); toast.success('Order cancelled'); }
    catch (e) { toast.error(errorMessage(e)); }
    finally { setCancelling(false); }
  };

  return (
    <PageState loading={loading} error={error}>
      {order && (
        <>
          <p><Link to={isAdmin ? '/admin/orders' : '/orders'}>‹ Back to orders</Link></p>
          <div className="card">
            <div className="row between">
              <h1>Order #{order.id}</h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="muted">Placed on {dateTime(order.createdAt)}</p>
            <p><strong>{order.shippingName}</strong><br />{order.shippingAddress}<br />{order.phone}</p>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th></tr></thead>
                <tbody>
                  {order.items.map(i => (
                    <tr key={i.productId}><td>{i.productName}</td><td>{money(i.price)}</td><td>{i.quantity}</td><td>{money(i.subtotal)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="total">Total: {money(order.total)}</p>
            {!isAdmin && CUSTOMER_CAN_CANCEL.includes(order.status) && (
              <button className="danger" disabled={cancelling} onClick={cancel}>{cancelling ? 'Cancelling...' : 'Cancel order'}</button>
            )}
          </div>
        </>
      )}
    </PageState>
  );
}

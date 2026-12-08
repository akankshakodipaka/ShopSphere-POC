import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageState from '../components/PageState';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';
import { getOrdersOfUser } from '../services/orderService';
import { dateTime, money } from '../utils/format';

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getOrdersOfUser(user.id)
      .then(list => setOrders([...list].sort((a, b) => b.id - a.id)))
      .catch(e => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [user.id]);

  return (
    <>
      <h1>My orders</h1>
      <PageState loading={loading} error={error}>
        {orders.length === 0 ? (
          <div className="card narrow"><p>You have not placed any orders yet.</p><Link className="btn" to="/products">Start shopping</Link></div>
        ) : (
          <div className="card table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th /></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{dateTime(o.createdAt)}</td>
                    <td>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                    <td>{money(o.total)}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td><Link to={`/orders/${o.id}`}>Details</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PageState>
    </>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageState from '../../components/PageState';
import { StatusBadge } from '../../components/StatusBadge';
import { errorMessage } from '../../services/api';
import { getAllOrders } from '../../services/orderService';
import { getAllProducts, getCategories } from '../../services/productService';
import { dateTime, money } from '../../utils/format';
import { STATUSES } from '../../utils/orderStatus';

// Numbers are counted from what the services return - nothing is stored here.
export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getAllProducts(), getCategories(false), getAllOrders()])
      .then(([products, categories, orders]) => setData({ products, categories, orders }))
      .catch(e => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h1>Admin dashboard</h1>
      <PageState loading={loading} error={error}>
        {data && (() => {
          const { products, categories, orders } = data;
          const revenue = orders.filter(o => o.status !== 'CANCELLED').reduce((s, o) => s + Number(o.total), 0);
          const lowStock = products.filter(p => p.active && p.stock <= 5);
          const recent = [...orders].sort((a, b) => b.id - a.id).slice(0, 5);
          return (
            <>
              <div className="stats">
                <div className="card stat"><span>Products</span><strong>{products.length}</strong></div>
                <div className="card stat"><span>Categories</span><strong>{categories.length}</strong></div>
                <div className="card stat"><span>Orders</span><strong>{orders.length}</strong></div>
                <div className="card stat"><span>Revenue (not cancelled)</span><strong>{money(revenue)}</strong></div>
              </div>
              <div className="two-col">
                <div className="card">
                  <h3>Orders by status</h3>
                  {STATUSES.map(s => (
                    <p key={s} className="row between"><StatusBadge status={s} /><strong>{orders.filter(o => o.status === s).length}</strong></p>
                  ))}
                </div>
                <div className="card">
                  <h3>Low stock (5 or fewer)</h3>
                  {lowStock.length === 0 ? <p className="muted">Nothing is running low.</p> : lowStock.slice(0, 8).map(p => (
                    <p key={p.id} className="row between"><span>{p.name}</span><strong>{p.stock}</strong></p>
                  ))}
                </div>
              </div>
              <div className="card">
                <div className="row between"><h3>Recent orders</h3><Link to="/admin/orders">All orders</Link></div>
                {recent.length === 0 ? <p className="muted">No orders yet.</p> : (
                  <div className="table-wrap"><table>
                    <thead><tr><th>Order</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                    <tbody>{recent.map(o => (
                      <tr key={o.id}><td><Link to={`/orders/${o.id}`}>#{o.id}</Link></td><td>{dateTime(o.createdAt)}</td><td>{money(o.total)}</td><td><StatusBadge status={o.status} /></td></tr>
                    ))}</tbody>
                  </table></div>
                )}
              </div>
            </>
          );
        })()}
      </PageState>
    </>
  );
}

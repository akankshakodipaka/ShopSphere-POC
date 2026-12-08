import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageState from '../../components/PageState';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../services/api';
import { getAllOrders, updateOrderStatus } from '../../services/orderService';
import { dateTime, money } from '../../utils/format';
import { NEXT_STATUS, STATUSES } from '../../utils/orderStatus';

export default function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    try { setOrders([...(await getAllOrders())].sort((a, b) => b.id - a.id)); setError(''); }
    catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const change = async (order, status) => {
    if (!status) return;
    setBusyId(order.id);
    try {
      const updated = await updateOrderStatus(order.id, status);
      setOrders(list => list.map(o => (o.id === updated.id ? updated : o)));
      toast.success(`Order #${order.id} is now ${status}`);
    } catch (e) { toast.error(errorMessage(e)); }
    finally { setBusyId(null); }
  };

  const shown = filter ? orders.filter(o => o.status === filter) : orders;

  return (
    <>
      <div className="row between">
        <h1>Orders</h1>
        <label className="inline">Status{' '}
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      </div>
      <PageState loading={loading} error={error}>
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Change status</th></tr></thead>
            <tbody>
              {shown.map(o => (
                <tr key={o.id}>
                  <td><Link to={`/orders/${o.id}`}>#{o.id}</Link></td>
                  <td>{o.shippingName}<br /><span className="muted">user {o.userId}</span></td>
                  <td>{dateTime(o.createdAt)}</td>
                  <td>{money(o.total)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td>
                    {(NEXT_STATUS[o.status] || []).length === 0 ? <span className="muted">Final</span> : (
                      <select disabled={busyId === o.id} value="" onChange={e => change(o, e.target.value)}>
                        <option value="">Move to...</option>
                        {NEXT_STATUS[o.status].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
              {shown.length === 0 && <tr><td colSpan="6" className="muted">No orders.</td></tr>}
            </tbody>
          </table>
        </div>
      </PageState>
    </>
  );
}

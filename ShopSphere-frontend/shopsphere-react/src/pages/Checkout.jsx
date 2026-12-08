import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Field from '../components/Field';
import PageState from '../components/PageState';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../services/api';
import { payAndPlaceOrder, previewBill } from '../services/orderService';
import { maxLen, phoneRule, required, validate } from '../utils/validators';
import BillView from '../components/BillView';

const RULES = {
  shippingName: [required('Name'), maxLen('Name', 100)],
  shippingAddress: [required('Address'), maxLen('Address', 255)],
  phone: [required('Phone'), phoneRule]
};

// Step 1: the Order service builds the bill from the cart. Step 2: shipping details, then "Pay & place order".
export default function Checkout() {
  const { user } = useAuth();
  const { refresh } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ shippingName: user?.name || '', shippingAddress: '', phone: user?.phone || '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    previewBill()
      .then(setBill)
      .catch(e => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const set = name => e => setForm(f => ({ ...f, [name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    const found = validate(form, RULES);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      const placed = await payAndPlaceOrder({ userId: user.id, ...form, shippingName: form.shippingName.trim(), shippingAddress: form.shippingAddress.trim(), phone: form.phone.trim() });
      await refresh();                         // the Order service emptied the cart
      toast.success('Order placed');
      navigate(`/orders/${placed.orderId}/confirmation`, { state: { bill: placed } });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h1>Checkout</h1>
      <PageState loading={loading} error={error}>
        {bill && (!bill.lines || bill.lines.length === 0) ? (
          <div className="card narrow"><p>Your cart is empty.</p><Link className="btn" to="/products">Continue shopping</Link></div>
        ) : bill && (
          <div className="two-col">
            <BillView bill={bill} />
            <form className="card" onSubmit={submit} noValidate>
              <h3>Shipping details</h3>
              <Field label="Full name" value={form.shippingName} onChange={set('shippingName')} error={errors.shippingName} />
              <Field as="textarea" rows="3" label="Address" value={form.shippingAddress} onChange={set('shippingAddress')} error={errors.shippingAddress} />
              <Field label="Phone" value={form.phone} onChange={set('phone')} error={errors.phone} />
              <button type="submit" disabled={saving}>{saving ? 'Placing order...' : 'Pay & place order'}</button>
              <p className="muted">The order is created from your cart and your cart is emptied.</p>
            </form>
          </div>
        )}
      </PageState>
    </>
  );
}

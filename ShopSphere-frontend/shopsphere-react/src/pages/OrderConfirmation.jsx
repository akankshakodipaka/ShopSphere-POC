import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import BillView from '../components/BillView';
import PageState from '../components/PageState';
import { errorMessage } from '../services/api';
import { getBill } from '../services/orderService';

// Right after checkout the bill arrives with the navigation; on refresh it is read again from the Order service.
export default function OrderConfirmation() {
  const { id } = useParams();
  const { state } = useLocation();
  const [bill, setBill] = useState(state?.bill || null);
  const [loading, setLoading] = useState(!state?.bill);
  const [error, setError] = useState('');

  useEffect(() => {
    if (bill) return;
    getBill(id).then(setBill).catch(e => setError(errorMessage(e))).finally(() => setLoading(false));
  }, [id, bill]);

  return (
    <PageState loading={loading} error={error}>
      {bill && (
        <>
          <div className="card narrow center">
            <h1>Thank you for your order!</h1>
            <p>Your order <strong>#{bill.orderId}</strong> has been placed.</p>
            <Link className="btn" to={`/orders/${bill.orderId}`}>View order</Link>{' '}
            <Link className="btn outline" to="/products">Keep shopping</Link>
          </div>
          <BillView bill={bill} />
        </>
      )}
    </PageState>
  );
}

import { dateTime, money } from '../utils/format';
import { StatusBadge } from './StatusBadge';

// The bill returned by the Order service (PaymentController)
export default function BillView({ bill }) {
  return (
    <div className="card bill">
      <div className="row between">
        <h3>Bill {bill.billNo}</h3>
        {bill.orderStatus && <StatusBadge status={bill.orderStatus} />}
      </div>
      <p className="muted">
        {bill.orderId ? `Order #${bill.orderId} · ` : ''}{dateTime(bill.billDate)}
      </p>
      {bill.shippingName && (
        <p>
          <strong>{bill.shippingName}</strong><br />
          {bill.shippingAddress}<br />
          {bill.phone}
        </p>
      )}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Product</th><th>Unit price</th><th>Qty</th><th>Line total</th></tr></thead>
          <tbody>
            {bill.lines.map(l => (
              <tr key={l.productId}>
                <td>{l.productName}</td>
                <td>{money(l.unitPrice)}</td>
                <td>{l.quantity}</td>
                <td>{money(l.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="total">Total to pay: {money(bill.total)} <span className="muted">({bill.itemCount} items)</span></p>
    </div>
  );
}

export function StatusBadge({ status }) {
  return <span className={'badge ' + String(status).toLowerCase()}>{status}</span>;
}

export function ActiveBadge({ active }) {
  return <span className={'badge ' + (active ? 'ok' : 'off')}>{active ? 'Active' : 'Inactive'}</span>;
}

export function StockBadge({ stock }) {
  if (stock <= 0) return <span className="badge off">Out of stock</span>;
  if (stock <= 5) return <span className="badge low">Only {stock} left</span>;
  return <span className="badge ok">In stock</span>;
}

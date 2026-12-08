export default function Spinner({ text = 'Loading...' }) {
  return <div className="spinner-box"><div className="spinner" /><span>{text}</span></div>;
}

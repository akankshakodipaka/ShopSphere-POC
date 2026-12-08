import Spinner from './Spinner';

// Shows a spinner while loading, an error box on failure, otherwise the page content
export default function PageState({ loading, error, children }) {
  if (loading) return <Spinner />;
  if (error) return <div className="alert error">{error}</div>;
  return children;
}

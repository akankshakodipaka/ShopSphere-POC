import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Wrap a page: <ProtectedRoute roles={['ADMIN','SUPER_ADMIN']}><Page /></ProtectedRoute>
// Not logged in -> login page (and back afterwards). Wrong role -> a "not allowed" message.
export default function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="card narrow">
        <h2>Not allowed</h2>
        <p className="muted">Your account ({user.role}) cannot open this page.</p>
      </div>
    );
  }
  return children;
}

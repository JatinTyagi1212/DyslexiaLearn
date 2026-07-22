import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function ProtectedRoute({ children, role }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && user?.role !== role) {
    const redirectPath = user?.role === 'teacher' ? '/teacher' : user?.role === 'parent' ? '/parent' : '/student';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
}

export default ProtectedRoute;

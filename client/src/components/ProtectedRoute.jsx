import { Navigate, Outlet } from 'react-router-dom';
import { useApp } from '../services/AppContext.jsx';

// Sends visitors to /login if they are not logged in.
// If a role is given, users with another role go back to the dashboard.
export default function ProtectedRoute({ role }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/dashboard" />;
  return <Outlet />;
}

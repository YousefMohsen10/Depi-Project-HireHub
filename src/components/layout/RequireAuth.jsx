import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getAuthenticatedUser } from "../../services/session";

export default function RequireAuth({ children }) {
  const location = useLocation();
  if (!getAuthenticatedUser()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children || <Outlet />;
}

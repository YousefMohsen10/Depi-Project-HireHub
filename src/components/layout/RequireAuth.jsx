import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getAuthenticatedUser } from "../../services/session";

export default function RequireAuth({ children }) {
  const location = useLocation();
  const user = getAuthenticatedUser();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.role === "employer") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children || <Outlet />;
}

import { Navigate } from "react-router-dom";
import { getToken, getRole, isTokenExpired, logout } from "../services/authService";

export default function ProtectedRoute({ children, allowedRole }) {
  const token = getToken();
  const role = getRole();

  if (!token || isTokenExpired(token)) {
    logout();
    return <Navigate to="/" replace />;
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}

import { useContext } from "react";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../../Context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
}

export default function ProtectedRoute({
  children,
}: ProtectedRouteProps) {
  const token = useContext(AuthContext)?.token;

  if (!token) {
    return <Navigate to="/Login" replace />;
  }

  return <>{children}</>;
}
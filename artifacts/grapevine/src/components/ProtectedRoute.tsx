import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireRole?: "admin" | "owner";
}

export function ProtectedRoute({ children, requireRole }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      setLocation("/login");
      return;
    }
    if (requireRole === "owner" && user.role !== "owner") {
      setLocation("/admin");
    } else if (requireRole === "admin" && user.role === "reader") {
      setLocation("/login");
    }
  }, [user, isLoading, requireRole, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;
  if (requireRole === "owner" && user.role !== "owner") return null;
  if (requireRole === "admin" && user.role === "reader") return null;

  return <>{children}</>;
}

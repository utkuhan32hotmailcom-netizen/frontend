import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Loading } from "../common/Status";

/** Giriş isteyen sayfaları sarar: yönetim, ekleme, düzenleme. */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Token kontrolü bitmeden karar verilmez; yoksa yenileyen kullanıcı girişe atılır.
  if (loading) return <Loading />;

  // Giriş yoksa giriş sayfasına; girişten sonra geri dönebilsin diye adres saklanır.
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return <>{children}</>;
}

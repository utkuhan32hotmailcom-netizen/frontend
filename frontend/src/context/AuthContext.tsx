import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { getCurrentUser, login as loginRequest } from "../api/auth-service";
import { TOKEN_KEY, getStatus } from "../api/client";
import type { User } from "../types/user";

interface AuthContextValue {
  user: User | null; // giriş yapan kullanıcı ya da null
  loading: boolean; // sayfa açılırken token kontrol ediliyor mu?
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Token varsa /auth/me cevabı gelene kadar karar verilmez.
  const [loading, setLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null);

  // Sayfa yenilenince state sıfırlanır ama token localStorage'da durur: kullanıcıyı geri yükle.
  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY) === null) return; // token yok: yapacak bir şey yok

    let cancelled = false;
    getCurrentUser()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch((err) => {
        // 401: token'ın süresi dolmuş ya da geçersiz → sil.
        // Backend kapalıysa token kalır; sunucu açılınca yeniden denenir.
        if (getStatus(err) === 401) localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function login(email: string, password: string) {
    const { token, user: loggedIn } = await loginRequest(email, password);
    localStorage.setItem(TOKEN_KEY, token);
    setUser(loggedIn);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (value === null) throw new Error("useAuth, AuthProvider içinde kullanılmalı.");
  return value;
}

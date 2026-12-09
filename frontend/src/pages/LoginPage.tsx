import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getErrorMessage, getStatus } from "../api/client";
import { ErrorMessage } from "../components/common/Status";
import { useAuth } from "../context/AuthContext";
import { validateLogin } from "../utils/validate-auth";
import type { LoginErrors } from "../utils/validate-auth";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Korumalı bir sayfadan gelindiyse girişten sonra oraya dönülür; yoksa yönetim.
  const from = (location.state as { from?: string } | null)?.from ?? "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    // 1. Önce vizedeki alan kontrolleri
    const found = validateLogin(email, password);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // 2. Geçtiyse context'teki login (await)
    setSubmitting(true);
    setServerError("");
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true }); // 3. başarılıysa yönetime
    } catch (err) {
      // 4. Hata: form temizlenmez, mesaj formun üstünde. Hangisinin yanlış olduğu söylenmez.
      setServerError(
        getStatus(err) === 401 ? "E-posta ya da şifre hatalı." : getErrorMessage(err),
      );
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {serverError && <ErrorMessage message={serverError} />}

      <div className="alan">
        <label htmlFor="email">E-posta</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={errors.email ? true : undefined}
        />
        {errors.email && <span className="hata-metni">{errors.email}</span>}
      </div>

      <div className="alan">
        <label htmlFor="password">Şifre</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={errors.password ? true : undefined}
        />
        {errors.password && <span className="hata-metni">{errors.password}</span>}
      </div>

      {/* İstek sürerken kilitli: aynı istek iki kez gönderilemez. */}
      <button type="submit" className="buton buton-mor" disabled={submitting}>
        {submitting ? "Giriş yapılıyor…" : "Giriş yap"}
      </button>

      <p className="alt-linkler">
        <Link to="/forgot-password">Şifremi unuttum</Link>
        <Link to="/register">Hesabın yok mu? Kayıt ol</Link>
      </p>
    </form>
  );
}

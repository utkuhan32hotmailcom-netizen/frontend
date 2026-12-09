import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/auth-service";
import { getErrorMessage, getStatus } from "../api/client";
import { ErrorMessage } from "../components/common/Status";
import { useAuth } from "../context/AuthContext";
import { validateRegister } from "../utils/validate-auth";
import type { RegisterErrors } from "../utils/validate-auth";

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    // 1. Alan kontrolleri
    const found = validateRegister({ name, email, password, password2 });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError("");
    try {
      // 2. Servisteki register
      await register({ name: name.trim(), email: email.trim(), password });
      // 3. Başarılıysa aynı bilgilerle giriş yap ve yönetime git
      await login(email.trim(), password);
      navigate("/admin", { replace: true });
    } catch (err) {
      // 4. Hata mesajı; form temizlenmez
      setServerError(
        getStatus(err) === 409 ? "Bu e-posta zaten kayıtlı." : getErrorMessage(err),
      );
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {serverError && <ErrorMessage message={serverError} />}

      <div className="alan">
        <label htmlFor="name">Ad Soyad</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={errors.name ? true : undefined}
        />
        {errors.name && <span className="hata-metni">{errors.name}</span>}
      </div>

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

      <div className="alan">
        <label htmlFor="password2">Şifre (tekrar)</label>
        <input
          id="password2"
          type="password"
          value={password2}
          onChange={(e) => setPassword2(e.target.value)}
          aria-invalid={errors.password2 ? true : undefined}
        />
        {errors.password2 && <span className="hata-metni">{errors.password2}</span>}
      </div>

      <button type="submit" className="buton buton-mor" disabled={submitting}>
        {submitting ? "Kaydediliyor…" : "Kayıt ol"}
      </button>

      <p className="alt-linkler">
        <Link to="/login">Zaten hesabın var mı? Giriş yap</Link>
      </p>
    </form>
  );
}

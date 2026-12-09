import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const herkes = [
  { to: "/", label: "Ana Sayfa" },
  { to: "/events", label: "Etkinlikler" },
];
const girisYapmis = [{ to: "/admin", label: "Yönetim" }];
const girisYapmamis = [
  { to: "/login", label: "Giriş" },
  { to: "/register", label: "Kayıt" },
];

export default function Navigation() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  // Token kontrol edilirken ne giriş ne yönetim bağlantısı gösterilir (yanlış menü yanıp sönmesin).
  const menu = loading ? herkes : [...herkes, ...(user ? girisYapmis : girisYapmamis)];

  function handleLogout() {
    logout(); // token silinir, ad menüden kalkar
    navigate("/");
  }

  return (
    <nav className="menu" aria-label="Ana menü">
      {menu.map((item) => (
        // end: Onsuz "/" her adresle eşleşir ve Ana Sayfa hep aktif görünür.
        <NavLink key={item.to} to={item.to} end={item.to === "/"}>
          {item.label}
        </NavLink>
      ))}

      {user && (
        <div className="menu-kullanici">
          <span className="menu-ad">{user.name}</span>
          <button type="button" className="menu-cikis" onClick={handleLogout}>
            Çıkış
          </button>
        </div>
      )}
    </nav>
  );
}

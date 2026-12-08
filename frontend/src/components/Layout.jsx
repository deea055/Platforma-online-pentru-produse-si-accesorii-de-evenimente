import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import styles from "./Layout.module.css";
import { useAuth } from "../context/AuthContext";

// Layout-ul comun pentru toate paginile Event Boutique.
function Layout() {
  const [darkMode, setDarkMode] = useState(false);
  const { utilizator, esteAutentificat, deconectare } = useAuth();
  const navigate = useNavigate();

  // Aplica tema luminoasa sau intunecata.
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  // Deconecteaza utilizatorul si il trimite la autentificare.
  function gestioneazaDeconectarea() {
    deconectare();
    navigate("/autentificare", { replace: true });
  }

  return (
    <div className={darkMode ? "dark-mode" : "light-mode"}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <button
            type="button"
            className={styles.themeToggle}
            onClick={() => setDarkMode((modAnterior) => !modAnterior)}
            aria-pressed={darkMode}
          >
            {darkMode ? "☀️ Mod luminos" : "🌙 Mod intunecat"}
          </button>

          {esteAutentificat ? (
            <div className={styles.authControls}>
              <span className={styles.userGreeting}>
                Buna, {utilizator?.nume}
              </span>
              <button
                type="button"
                className={styles.authButton}
                onClick={gestioneazaDeconectarea}
              >
                Deconectare
              </button>
            </div>
          ) : (
            <NavLink
              to="/autentificare"
              className={styles.authButton}
            >
              Autentificare
            </NavLink>
          )}

                    <NavLink
            to="/cos"
            className={styles.cartButton}
            aria-label="Deschide cosul de cumparaturi"
          >
            <span aria-hidden="true">🛒</span>
            <span>Cosul meu</span>
          </NavLink>

          <div className={styles.headerSymbol}>♡</div>

          <h1>Event Boutique</h1>

          <p>
            PRODUSE SI ACCESORII PENTRU MOMENTE SPECIALE
          </p>

          <nav className={styles.nav} data-testid="nav">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive
                  ? `${styles.navLink} ${styles.navActive}`
                  : styles.navLink
              }
            >
              Produse
            </NavLink>

            <NavLink
              to="/despre"
              className={({ isActive }) =>
                isActive
                  ? `${styles.navLink} ${styles.navActive}`
                  : styles.navLink
              }
            >
              Despre
            </NavLink>
          </nav>
        </div>
      </header>

      <main className={styles.container}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        Proiect Tehnologii Web - Event Boutique
      </footer>
    </div>
  );
}

export default Layout;


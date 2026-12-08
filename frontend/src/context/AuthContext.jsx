import { createContext, useContext, useState } from "react";
import {
  loginUser,
  registerUser,
  setToken,
  clearToken,
} from "../api";

// Contextul folosit pentru gestionarea autentificarii.
const AuthContext = createContext(null);

// Furnizorul sesiunii pentru intreaga aplicatie.
export function AuthProvider({ children }) {
  // Restauram utilizatorul si tokenul dupa reincarcarea paginii.
  const [utilizator, setUtilizator] = useState(() => {
    const token = localStorage.getItem("event-boutique-token");
    const date = localStorage.getItem("event-boutique-user");

    if (!token || !date) {
      return null;
    }

    try {
      return JSON.parse(date);
    } catch {
      localStorage.removeItem("event-boutique-user");
      clearToken();
      return null;
    }
  });

  // Autentifica utilizatorul si salveaza sesiunea.
  async function autentificare(email, parola) {
    const raspuns = await loginUser({ email, parola });

    setToken(raspuns.token);
    localStorage.setItem(
      "event-boutique-user",
      JSON.stringify(raspuns.utilizator)
    );

    setUtilizator(raspuns.utilizator);

    return raspuns.utilizator;
  }

  // Creeaza un cont si porneste automat sesiunea.
  async function inregistrare(nume, email, parola) {
    const raspuns = await registerUser({ nume, email, parola });

    setToken(raspuns.token);
    localStorage.setItem(
      "event-boutique-user",
      JSON.stringify(raspuns.utilizator)
    );

    setUtilizator(raspuns.utilizator);

    return raspuns.utilizator;
  }

  // Deconecteaza utilizatorul si sterge datele sesiunii.
  function deconectare() {
    clearToken();
    localStorage.removeItem("event-boutique-user");
    setUtilizator(null);
  }

  return (
    <AuthContext.Provider
      value={{
        utilizator,
        esteAutentificat: Boolean(utilizator),
        autentificare,
        inregistrare,
        deconectare,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook pentru accesarea functiilor de autentificare.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth trebuie folosit in interiorul AuthProvider.");
  }

  return context;
}

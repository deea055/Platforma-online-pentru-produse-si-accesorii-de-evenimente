import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

import Layout from "./components/Layout";
import ProdusePage from "./pages/ProdusePage";
import ProdusDetaliuPage from "./pages/ProdusDetaliuPage";
import DesprePage from "./pages/DesprePage";
import NotFoundPage from "./pages/NotFoundPage";
import CosPage from "./pages/CosPage.jsx";
import AuthPage from "./pages/AuthPage";
import { useAuth } from "./context/AuthContext";

// Impiedica utilizatorii autentificati sa revina la pagina de autentificare.
function RuteAutentificare() {
  const { esteAutentificat } = useAuth();

  return esteAutentificat
    ? <Navigate to="/" replace />
    : <AuthPage />;
}

// Configurarea rutelor aplicatiei Event Boutique.
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Catalogul si detaliile produselor sunt publice. */}
        <Route path="/" element={<ProdusePage />} />
        <Route path="/produse/:id" element={<ProdusDetaliuPage />} />

        {/* Cosul este disponibil fara cont. */}
        <Route path="/cos" element={<CosPage />} />

        {/* Pagina Despre este publica. */}
        <Route path="/despre" element={<DesprePage />} />

        {/* Pagina de autentificare si creare cont. */}
        <Route
          path="/autentificare"
          element={<RuteAutentificare />}
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;

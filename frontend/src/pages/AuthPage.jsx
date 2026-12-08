import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "./AuthPage.module.css";

// Pagina pentru autentificare si inregistrare.
function AuthPage() {
  const navigate = useNavigate();
  const { autentificare, inregistrare } = useAuth();

  const [modInregistrare, setModInregistrare] = useState(false);
  const [nume, setNume] = useState("");
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [confirmareParola, setConfirmareParola] = useState("");
  const [eroare, setEroare] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [seIncarca, setSeIncarca] = useState(false);

  // Trimite datele catre backend si gestioneaza raspunsul.
  async function gestioneazaTrimiterea(event) {
    event.preventDefault();
    setEroare("");
    setMesaj("");

    if (modInregistrare && parola !== confirmareParola) {
      setEroare("Parolele introduse nu coincid.");
      return;
    }

    setSeIncarca(true);

    try {
      if (modInregistrare) {
        await inregistrare(nume, email, parola);
      } else {
        await autentificare(email, parola);
      }

      navigate("/", { replace: true });
    } catch (err) {
      setEroare(err.message || "A aparut o eroare. Incearca din nou.");
    } finally {
      setSeIncarca(false);
    }
  }

  // Schimba formularul intre autentificare si inregistrare.
  function schimbaModul() {
    setModInregistrare((valoare) => !valoare);
    setEroare("");
    setMesaj("");
    setParola("");
    setConfirmareParola("");
  }

  return (
    <section className={`${styles.authPage} auth-page-layout`}>
      <div className={styles.authCard}>
        <div className={styles.decoratie}>♡</div>

        <h2>
          {modInregistrare ? "Creeaza-ti cont" : "Bine ai revenit!"}
        </h2>

        <p className={styles.descriere}>
          {modInregistrare
            ? "Alatura-te comunitatii Event Boutique."
            : "Autentifica-te pentru a-ti gestiona produsele."}
        </p>

        <form onSubmit={gestioneazaTrimiterea} className={styles.form}>
          {modInregistrare && (
            <div className={styles.camp}>
              <label htmlFor="nume">Nume complet</label>
              <input
                id="nume"
                type="text"
                value={nume}
                onChange={(event) => setNume(event.target.value)}
                placeholder="Introdu numele tau"
                minLength={2}
                maxLength={100}
                required
                autoComplete="name"
              />
            </div>
          )}

          <div className={styles.camp}>
            <label htmlFor="email">Adresa de email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="exemplu@email.com"
              required
              autoComplete="email"
            />
          </div>

          <div className={styles.camp}>
            <label htmlFor="parola">Parola</label>
            <input
              id="parola"
              type="password"
              value={parola}
              onChange={(event) => setParola(event.target.value)}
              placeholder="Minimum 8 caractere"
              minLength={8}
              required
              autoComplete={modInregistrare ? "new-password" : "current-password"}
            />
          </div>

          {modInregistrare && (
            <div className={styles.camp}>
              <label htmlFor="confirmareParola">Confirma parola</label>
              <input
                id="confirmareParola"
                type="password"
                value={confirmareParola}
                onChange={(event) => setConfirmareParola(event.target.value)}
                placeholder="Introdu parola din nou"
                minLength={8}
                required
                autoComplete="new-password"
              />
            </div>
          )}

          {eroare && (
            <p className={styles.eroare} role="alert">
              {eroare}
            </p>
          )}

          {mesaj && (
            <p className={styles.mesaj} role="status">
              {mesaj}
            </p>
          )}

          <button
            type="submit"
            className={styles.submitButton}
            disabled={seIncarca}
          >
            {seIncarca
              ? "Se proceseaza..."
              : modInregistrare
                ? "Creeaza cont"
                : "Autentificare"}
          </button>
        </form>

        <div className={styles.schimbareMod}>
          <span>
            {modInregistrare
              ? "Ai deja un cont?"
              : "Nu ai inca un cont?"}
          </span>

          <button type="button" onClick={schimbaModul}>
            {modInregistrare ? "Autentifica-te" : "Creeaza cont"}
          </button>
        </div>
      </div>
    </section>
  );
}

export default AuthPage;


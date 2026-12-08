
import { useState, useEffect } from "react";
import styles from "./ProdusForm.module.css";

import { NUME_MAX, TIP_INITIAL } from "../constants.js";
import { fetchCategorii } from "../api.js";

export default function ProdusForm({
  onAdd,
  produsEditare = null,
  onUpdate,
  onCancel,
}) {
  // Retine datele introduse in formular.
  const [nume, setNume] = useState(produsEditare?.nume || "");
  const [tip, setTip] = useState(produsEditare?.tip || TIP_INITIAL);

  // Retine categoriile disponibile din MariaDB.
  const [categorii, setCategorii] = useState([]);

  // Retine starea formularului.
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);
  const [incarcaCategorii, setIncarcaCategorii] = useState(true);

  // Verifica daca formularul este folosit pentru editare.
  const esteEditare = Boolean(produsEditare);

  // Incarca categoriile din baza de date.
  useEffect(() => {
    let ignore = false;

    async function incarcaDate() {
      try {
        const date = await fetchCategorii();

        if (!ignore) {
          setCategorii(date);

          if (!produsEditare) {
            const categorieInitiala = date.find(
              (categorie) => categorie.nume === TIP_INITIAL
            );

            setTip(categorieInitiala?.nume || date[0]?.nume || "");
          }
        }
      } catch {
        if (!ignore) {
          setEroare("Categoriile nu au putut fi incarcate.");
        }
      } finally {
        if (!ignore) {
          setIncarcaCategorii(false);
        }
      }
    }

    incarcaDate();

    return () => {
      ignore = true;
    };
  }, [produsEditare]);

  // Actualizeaza campurile cand se schimba produsul editat.
  useEffect(() => {
    setNume(produsEditare?.nume || "");
    setTip(produsEditare?.tip || TIP_INITIAL);
    setEroare("");
  }, [produsEditare]);

  // Verifica datele introduse.
  function valideaza() {
    const numeCurat = nume.trim();

    if (numeCurat === "") {
      return "Numele produsului este obligatoriu.";
    }

    if (numeCurat.length > NUME_MAX) {
      return `Numele poate avea maximum ${NUME_MAX} de caractere.`;
    }

    if (!categorii.some((categorie) => categorie.nume === tip)) {
      return "Selecteaza o categorie valida.";
    }

    return "";
  }

  // Salveaza produsul nou sau modificarile produsului existent.
  async function handleSubmit(e) {
    e.preventDefault();

    if (trimite || incarcaCategorii) return;

    const mesaj = valideaza();

    if (mesaj) {
      setEroare(mesaj);
      return;
    }

    setEroare("");
    setTrimite(true);

    try {
      const dateProdus = {
        nume: nume.trim(),
        tip,
      };

      if (esteEditare) {
        await onUpdate(dateProdus);
      } else {
        await onAdd({
          ...dateProdus,
          indisponibil: false,
        });

        setNume("");
        setTip(TIP_INITIAL);
      }
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
      data-testid="form"
    >
      {/* Campul pentru numele produsului. */}
      <label>
        Nume produs
        <input
          type="text"
          value={nume}
          onChange={(e) => setNume(e.target.value)}
          placeholder="Ex: Invitatie de nunta"
          maxLength={NUME_MAX}
          aria-invalid={Boolean(eroare)}
          data-testid="form-title"
        />
      </label>

      {/* Selectarea categoriei din MariaDB. */}
      <label>
        Tip produs
        <select
          value={tip}
          onChange={(e) => setTip(e.target.value)}
          disabled={incarcaCategorii || categorii.length === 0}
          data-testid="form-tip"
        >
          {categorii.map((categorie) => (
            <option key={categorie.id} value={categorie.nume}>
              {categorie.nume}
            </option>
          ))}
        </select>
      </label>

      {/* Afiseaza eventualele erori. */}
      {eroare && (
        <p className="error" data-testid="form-error">
          {eroare}
        </p>
      )}

      {/* Butonul principal al formularului. */}
      <button
        type="submit"
        disabled={trimite || incarcaCategorii || categorii.length === 0}
        data-testid="form-submit"
      >
        {incarcaCategorii
          ? "Se incarca..."
          : trimite
            ? "Se salveaza..."
            : esteEditare
              ? "Salveaza modificarile"
              : "Adauga produs"}
      </button>

      {/* Butonul de anulare apare numai la editare. */}
      {esteEditare && (
        <button
          type="button"
          onClick={onCancel}
          disabled={trimite}
        >
          Anuleaza
        </button>
      )}
    </form>
  );
}

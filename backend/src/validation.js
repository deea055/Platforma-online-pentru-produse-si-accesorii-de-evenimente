
 // Validarea datelor primite de la frontend.
 // Serverul verifica datele chiar daca formularul React are deja validare.

export const TIPURI = ["Invitatii", "Lumanari", "Accesorii"];

const NUME_MAX = 100;

// Verifica datele unui produs.
// partial = true permite modificarea doar a anumitor campuri prin PATCH.
export function valideazaProdus(body, { partial = false } = {}) {
  const erori = [];
  const date = {};

  // Verificam ca datele primite sa fie un obiect JSON valid.
  if (
    body === null ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return {
      erori: ["Datele trebuie sa fie un obiect JSON"],
      date
    };
  }

  // Validarea numelui produsului.
  if (!partial || body.nume !== undefined) {
    if (typeof body.nume !== "string" || body.nume.trim() === "") {
      erori.push("Numele produsului este obligatoriu");
    } else if (body.nume.trim().length > NUME_MAX) {
      erori.push(`Numele poate avea maximum ${NUME_MAX} de caractere`);
    } else {
      date.nume = body.nume.trim();
    }
  }

  // Validarea categoriei produsului.
  if (!partial || body.tip !== undefined) {
    const tip = body.tip ?? "Invitatii";

    if (!TIPURI.includes(tip)) {
      erori.push(`Tipul trebuie sa fie unul dintre: ${TIPURI.join(", ")}`);
    } else {
      date.tip = tip;
    }
  }

  // Validarea disponibilitatii produsului.
  if (body.indisponibil !== undefined) {
    if (typeof body.indisponibil !== "boolean") {
      erori.push("Indisponibil trebuie sa fie true sau false");
    } else {
      date.indisponibil = body.indisponibil;
    }
  } else if (!partial) {
    date.indisponibil = false;
  }

  return { erori, date };
}

// Verifica daca ID-ul primit in URL este un numar intreg pozitiv.
export function parseId(value) {
  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
}

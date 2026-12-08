export const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3001";

// Cheia folosita pentru pastrarea tokenului JWT.
const TOKEN_KEY = "event-boutique-token";

// Citeste tokenul salvat in browser.
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Salveaza tokenul dupa autentificare.
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

// Sterge tokenul la deconectare.
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// Functie comuna pentru cererile catre server.
async function request(path, options = {}) {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Trimitem automat tokenul pentru rutele protejate.
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let mesaj = `Eroare server: ${res.status}`;

    try {
      const date = await res.json();
      mesaj = date.error || mesaj;
    } catch {
      // Pastram mesajul implicit daca raspunsul nu este JSON.
    }

    throw new Error(mesaj);
  }

  return res.status === 204 ? null : res.json();
}

// Etapa 11 - Inregistrarea unui utilizator nou.
export function registerUser(date) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(date),
  });
}

// Etapa 11 - Autentificarea unui utilizator existent.
export function loginUser(date) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(date),
  });
}

// Etapa 6 - Citirea tuturor produselor.
export function fetchProduse() {
  return request("/produse");
}

// Etapa 8 - Citirea unui singur produs dupa ID.
export function fetchProdus(id) {
  return request(`/produse/${id}`);
}

// Etapa 7 - Adaugarea unui produs.
export function createProdus(produs) {
  return request("/produse", {
    method: "POST",
    body: JSON.stringify(produs),
  });
}

// Etapa 7 - Modificarea unui produs.
export function updateProdus(id, changes) {
  return request(`/produse/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

// Etapa 7 - Stergerea unui produs.
export function deleteProdus(id) {
  return request(`/produse/${id}`, {
    method: "DELETE",
  });
}

// Etapa 10 - Citirea tuturor categoriilor din MariaDB.
export function fetchCategorii() {
  return request("/categorii");
}

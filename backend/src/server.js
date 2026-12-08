
import "dotenv/config";
import app from "./app.js";
import { verificaConexiunea } from "./db.js";

// Preluam portul din fisierul .env
const PORT = process.env.PORT || 3001;

// Verificam baza de date inainte de pornirea serverului
async function pornesteServerul() {
  try {
    await verificaConexiunea();

    app.listen(PORT, () => {
      console.log(`Serverul ruleaza pe http://localhost:${PORT}`);
    });
  } catch (eroare) {
    console.error("Eroare la conectarea cu MariaDB:", eroare.message);
    process.exit(1);
  }
}

pornesteServerul();

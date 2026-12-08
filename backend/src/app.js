
import express from "express";
import cors from "cors";
import produseRouter from "./routes/produse.js";
import categoriiRouter from "./routes/categorii.js";

// Cream aplicatia Express.
const app = express();

// Permitem cereri din frontendul React.
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173"
  })
);

// Permitem serverului sa citeasca date JSON.
app.use(express.json());

// Ruta pentru verificarea functionarii serverului.
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Conectam rutele pentru produse.
app.use("/produse", produseRouter);

// Conectam ruta pentru categorii.
app.use("/categorii", categoriiRouter);

// Raspuns pentru rutele care nu exista.
app.use((req, res) => {
  res.status(404).json({
    error: "Ruta nu exista"
  });
});

// Gestionarea erorilor MariaDB si a erorilor neasteptate.
app.use((err, req, res, next) => {
  console.error(err);

  // Tratarea erorilor de cheie straina.
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({
      error: "Referinta catre o categorie sau un utilizator invalid."
    });
  }

  // Tratarea stergerii unei inregistrari deja utilizate.
  if (err.code === "ER_ROW_IS_REFERENCED_2") {
    return res.status(409).json({
      error: "Inregistrarea nu poate fi stearsa deoarece este utilizata."
    });
  }

  // Tratarea inregistrarilor duplicate.
  if (err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      error: "Aceasta inregistrare exista deja."
    });
  }

  const status = err.status || 500;

  res.status(status).json({
    error: status === 500 ? "Eroare interna" : err.message
  });
});

export default app;

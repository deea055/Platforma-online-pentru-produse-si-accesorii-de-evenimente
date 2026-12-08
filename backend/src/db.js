
import mysql from "mysql2/promise";
import dotenv from "dotenv";

// Incarcam variabilele de configurare din fisierul .env
dotenv.config();

// Cream un pool de conexiuni pentru baza de date
export const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Verificam daca baza de date poate fi accesata
export async function verificaConexiunea() {
  const conexiune = await db.getConnection();

  try {
    await conexiune.query("SELECT 1");
    console.log("Conexiunea la MariaDB a fost realizata cu succes.");
  } finally {
    conexiune.release();
  }
}

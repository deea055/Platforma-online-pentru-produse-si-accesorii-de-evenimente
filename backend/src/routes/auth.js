import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";

const router = Router();

// Genereaza un token JWT pentru utilizatorul autentificat.
function genereazaToken(utilizator) {
  return jwt.sign(
    {
      id: utilizator.id,
      email: utilizator.email
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
  );
}

// POST /auth/register
// Creeaza un cont nou si salveaza parola sub forma hash.
router.post("/register", async (req, res, next) => {
  try {
    const { nume, email, parola } = req.body ?? {};

    if (
      typeof nume !== "string" ||
      nume.trim().length < 2 ||
      nume.trim().length > 100 ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof parola !== "string" ||
      parola.length < 8
    ) {
      return res.status(400).json({
        error: "Introdu un nume valid, un email valid si o parola de minimum 8 caractere."
      });
    }

    const emailCurat = email.trim().toLowerCase();

    const [existente] = await db.execute(
      "SELECT id FROM users WHERE email = ?",
      [emailCurat]
    );

    if (existente.length > 0) {
      return res.status(409).json({
        error: "Exista deja un cont cu acest email."
      });
    }

    const parolaHash = await bcrypt.hash(parola, 12);

    const [rezultat] = await db.execute(
      "INSERT INTO users (nume, email, parola_hash) VALUES (?, ?, ?)",
      [nume.trim(), emailCurat, parolaHash]
    );

    const utilizator = {
      id: rezultat.insertId,
      nume: nume.trim(),
      email: emailCurat
    };

    const token = genereazaToken(utilizator);

    res.status(201).json({
      mesaj: "Contul a fost creat cu succes.",
      utilizator,
      token
    });
  } catch (eroare) {
    next(eroare);
  }
});

// POST /auth/login
// Verifica datele de autentificare si returneaza un token JWT.
router.post("/login", async (req, res, next) => {
  try {
    const { email, parola } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof parola !== "string" ||
      email.trim() === "" ||
      parola === ""
    ) {
      return res.status(400).json({
        error: "Emailul si parola sunt obligatorii."
      });
    }

    const [utilizatori] = await db.execute(
      "SELECT id, nume, email, parola_hash FROM users WHERE email = ?",
      [email.trim().toLowerCase()]
    );

    if (utilizatori.length === 0) {
      return res.status(401).json({
        error: "Email sau parola incorecta."
      });
    }

    const utilizatorGasit = utilizatori[0];
    const parolaCorecta = await bcrypt.compare(
      parola,
      utilizatorGasit.parola_hash
    );

    if (!parolaCorecta) {
      return res.status(401).json({
        error: "Email sau parola incorecta."
      });
    }

    const utilizator = {
      id: utilizatorGasit.id,
      nume: utilizatorGasit.nume,
      email: utilizatorGasit.email
    };

    const token = genereazaToken(utilizator);

    res.json({
      mesaj: "Autentificare realizata cu succes.",
      utilizator,
      token
    });
  } catch (eroare) {
    next(eroare);
  }
});

export default router;

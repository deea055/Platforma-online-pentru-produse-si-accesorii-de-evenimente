import { Router } from "express";
import { db } from "../db.js";
import { parseId, valideazaProdus } from "../validation.js";
import { verificaAutentificarea } from "../middleware/auth.js";

const router = Router();

// Citirea produselor este publica. Modificarile necesita autentificare.

// Interogare comuna pentru produse, impreuna cu numele categoriei.
const SELECT_PRODUSE = `
  SELECT
    p.id,
    p.nume,
    c.nume AS tip,
    p.indisponibil
  FROM produse p
  LEFT JOIN categorii c ON p.categorie_id = c.id
`;

// Cauta ID-ul categoriei dupa numele primit de la frontend.
async function gasesteCategorie(tip) {
  const [categorii] = await db.execute(
    "SELECT id FROM categorii WHERE nume = ?",
    [tip]
  );

  return categorii[0]?.id ?? null;
}

// GET /produse - afiseaza toate produsele din catalog, fara autentificare.
router.get("/", async (req, res, next) => {
  try {
    const [produse] = await db.execute(
      `${SELECT_PRODUSE} ORDER BY p.id`
    );

    res.json(produse);
  } catch (eroare) {
    next(eroare);
  }
});

// GET /produse/:id - afiseaza detaliile unui produs, fara autentificare.
router.get("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);

    if (!id) {
      return res.status(400).json({ error: "ID invalid" });
    }

    const [produse] = await db.execute(
      `${SELECT_PRODUSE} WHERE p.id = ?`,
      [id]
    );

    if (produse.length === 0) {
      return res.status(404).json({
        error: "Produsul nu exista"
      });
    }

    res.json(produse[0]);
  } catch (eroare) {
    next(eroare);
  }
});

// POST /produse - adauga produs pentru utilizatorul autentificat.
router.post("/", verificaAutentificarea, async (req, res, next) => {
  try {
    const { erori, date } = valideazaProdus(req.body ?? {});

    if (erori.length > 0) {
      return res.status(400).json({
        error: erori.join("; ")
      });
    }

    const categorieId = await gasesteCategorie(date.tip);

    if (!categorieId) {
      return res.status(400).json({
        error: "Categoria selectata nu exista"
      });
    }

    const [rezultat] = await db.execute(
      `INSERT INTO produse
        (user_id, categorie_id, nume, indisponibil)
       VALUES (?, ?, ?, ?)`,
      [req.utilizator.id, categorieId, date.nume, date.indisponibil]
    );

    const [produse] = await db.execute(
      `${SELECT_PRODUSE} WHERE p.id = ? AND p.user_id = ?`,
      [rezultat.insertId, req.utilizator.id]
    );

    res.status(201).json(produse[0]);
  } catch (eroare) {
    next(eroare);
  }
});

// PATCH /produse/:id - modifica doar un produs propriu.
router.patch("/:id", verificaAutentificarea, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);

    if (!id) {
      return res.status(400).json({ error: "ID invalid" });
    }

    const [existente] = await db.execute(
      "SELECT id FROM produse WHERE id = ? AND user_id = ?",
      [id, req.utilizator.id]
    );

    if (existente.length === 0) {
      return res.status(404).json({
        error: "Produsul nu exista"
      });
    }

    const { erori, date } = valideazaProdus(
      req.body ?? {},
      { partial: true }
    );

    if (erori.length > 0) {
      return res.status(400).json({
        error: erori.join("; ")
      });
    }

    const campuri = [];
    const valori = [];

    if (date.nume !== undefined) {
      campuri.push("nume = ?");
      valori.push(date.nume);
    }

    if (date.tip !== undefined) {
      const categorieId = await gasesteCategorie(date.tip);

      if (!categorieId) {
        return res.status(400).json({
          error: "Categoria selectata nu exista"
        });
      }

      campuri.push("categorie_id = ?");
      valori.push(categorieId);
    }

    if (date.indisponibil !== undefined) {
      campuri.push("indisponibil = ?");
      valori.push(date.indisponibil);
    }

    if (campuri.length > 0) {
      valori.push(id, req.utilizator.id);

      await db.execute(
        `UPDATE produse SET ${campuri.join(", ")} WHERE id = ? AND user_id = ?`,
        valori
      );
    }

    const [produse] = await db.execute(
      `${SELECT_PRODUSE} WHERE p.id = ?`,
      [id]
    );

    res.json(produse[0]);
  } catch (eroare) {
    next(eroare);
  }
});

// DELETE /produse/:id - sterge doar un produs propriu.
router.delete("/:id", verificaAutentificarea, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);

    if (!id) {
      return res.status(400).json({ error: "ID invalid" });
    }

    const [rezultat] = await db.execute(
      "DELETE FROM produse WHERE id = ? AND user_id = ?",
      [id, req.utilizator.id]
    );

    if (rezultat.affectedRows === 0) {
      return res.status(404).json({
        error: "Produsul nu exista"
      });
    }

    res.status(204).end();
  } catch (eroare) {
    next(eroare);
  }
});

export default router;


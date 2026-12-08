
import { Router } from "express";
import { db } from "../db.js";

const router = Router();

// GET /categorii
// Returneaza toate categoriile disponibile din baza de date.
router.get("/", async (req, res, next) => {
  try {
    const [categorii] = await db.query(
      "SELECT id, nume FROM categorii ORDER BY id"
    );

    res.json(categorii);
  } catch (eroare) {
    next(eroare);
  }
});

export default router;

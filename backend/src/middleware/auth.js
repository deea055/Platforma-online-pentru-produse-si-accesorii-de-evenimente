import jwt from "jsonwebtoken";

// Verifica tokenul JWT trimis de utilizator.
export function verificaAutentificarea(req, res, next) {
  const antet = req.headers.authorization;

  if (!antet || !antet.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Trebuie sa te autentifici."
    });
  }

  const token = antet.split(" ")[1];

  try {
    const date = jwt.verify(token, process.env.JWT_SECRET);

    req.utilizator = {
      id: date.id,
      email: date.email
    };

    next();
  } catch {
    return res.status(401).json({
      error: "Token invalid sau expirat."
    });
  }
}

import jwt from "jsonwebtoken";

function unauthorized(res, message) {
  return res.status(401).json({ error: { message } });
}

// Authorization: Bearer <token>
export function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return unauthorized(res, "Token is missing");
  }
  const token = header.slice("Bearer ".length);
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET); // decode değil
  } catch {
    return unauthorized(res, "Invalid or expired token");
  }
  req.user = { id: payload.sub };
  next();
}

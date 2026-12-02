import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

function invalidLogin(res) { // iki durumda da aynı mesaj
  return res.status(401)
    .json({ error: { message: "Invalid email or password" } });
}

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};
    if (!name || !email || !password) {
      return res.status(400)
        .json({ error: { message: "name, email and password are required" } });
    }
    if (password.length < 6) {
      return res.status(400)
        .json({ error: { message: "Password must be at least 6 characters" } });
    }
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409)
        .json({ error: { message: "Email already registered" } });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
      return invalidLogin(res); // eksik alan da aynı mesaj
    }
    const user = await User.findOne({ email });
    if (!user) return invalidLogin(res);
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return invalidLogin(res);
    const token = jwt.sign(
      { sub: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me (önce auth middleware'i)
export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(401)
        .json({ error: { message: "User not found" } });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
}

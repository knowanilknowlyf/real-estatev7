import { PrismaClient } from "@prisma/client";
import { hashPassword, comparePassword } from "../utils/hash.util.js";
import { generateToken } from "../utils/jwt.util.js";
import { publishEvent } from "../rabbit/publish.js";

const prisma = new PrismaClient();


export const createUser = async (req, res) => {
  try {
    if (req.body.role !== "admin") {
      return res.status(403).json({ error: "Only admin can create users" });
    }

    const { name, email, password, role } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: "Email exists" });

    const hashed = await hashPassword(password);

    const user = await prisma.user.create({
      data: { name, email, password: hashed, role },
    });

    publishEvent("user.created", { id: user.id, email: user.email });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const match = await comparePassword(password, user.password);
    if (!match) return res.status(400).json({ error: "Invalid credentials" });

    const token = generateToken(user);

    publishEvent("user.loggedin", { id: user.id });

    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

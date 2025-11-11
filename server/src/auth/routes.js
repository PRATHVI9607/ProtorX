import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { JWT_SECRET } from '../config.js';

const r = Router();

/** LOGIN (Admin / Student) */
r.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(400).json({ error: 'User not found' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(400).json({ error: 'Invalid password' });

  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '12h' });
  res.json({ token, role: user.role, name: user.name, id: user.id });
});

/** STUDENT REGISTER */
r.post('/register', async (req, res) => {
  try {
    const { email, password, name, year, department } = req.body;
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.status(400).json({ error: 'User already exists' });
    const hash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: { email, name, passwordHash: hash, role: 'STUDENT', year: year ?? null, department: department ?? null }
    });
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Register failed' });
  }
});

export default r;

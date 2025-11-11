import { Router } from 'express';
import { prisma } from '../db.js';
const r = Router();

r.get('/', async (req, res) => {
  const { sectionId } = req.query;
  const where = sectionId ? { sectionId: Number(sectionId) } : {};
  const qs = await prisma.question.findMany({ where, orderBy: { id: 'desc' } });
  res.json(qs);
});

r.post('/', async (req, res) => {
  const { sectionId, type, text, options, answer, points } = req.body;
  const q = await prisma.question.create({
    data: {
      sectionId: Number(sectionId),
      type,
      text,
      options: options ?? null,
      answer: answer ?? null,
      points: points ?? 1
    }
  });
  res.json(q);
});

r.delete('/:id', async (req, res) => {
  await prisma.question.delete({ where: { id: Number(req.params.id) } });
  res.json({ ok: true });
});

export default r;

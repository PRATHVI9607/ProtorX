import { Router } from 'express';
import { prisma } from '../db.js';
const r = Router();

r.get('/', async (_req, res) => {
  res.json(await prisma.section.findMany({ orderBy: { name: 'asc' } }));
});

r.post('/', async (req, res) => {
  const { name, isGeneral } = req.body;
  const s = await prisma.section.create({ data: { name, isGeneral: !!isGeneral } });
  res.json(s);
});

r.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  await prisma.question.deleteMany({ where: { sectionId: id } });
  await prisma.section.delete({ where: { id } });
  res.json({ ok: true });
});

export default r;

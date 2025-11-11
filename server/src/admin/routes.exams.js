import { Router } from "express";
import { prisma } from "../db.js";

const r = Router();

// list exams for admin
r.get("/", async (_req, res) => {
  const rows = await prisma.exam.findMany({ orderBy: { id: "desc" } });
  res.json(rows);
});

// create exam with start/end & publish
r.post("/", async (req, res) => {
  try {
    const {
      name,
      durationMin,
      sectionIds,
      numQuestions,
      startAt,   // ISO string or empty
      endAt,     // ISO string or empty
      isPublished,
    } = req.body;

    const row = await prisma.exam.create({
      data: {
        name,
        durationMin: Number(durationMin),
        sectionIds: Array.isArray(sectionIds)
          ? sectionIds.map((n) => Number(n))
          : [],
        numQuestions: Number(numQuestions),
        startAt: startAt ? new Date(startAt) : null,
        endAt: endAt ? new Date(endAt) : null,
        isPublished: !!isPublished,
      },
    });

    res.json(row);
  } catch (e) {
    console.error("admin create exam", e);
    res.status(500).json({ error: e.message });
  }
});

// update (optional)
r.patch("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, durationMin, sectionIds, numQuestions, startAt, endAt, isPublished } = req.body;

    const row = await prisma.exam.update({
      where: { id },
      data: {
        name,
        durationMin: durationMin !== undefined ? Number(durationMin) : undefined,
        sectionIds: Array.isArray(sectionIds) ? sectionIds.map(Number) : undefined,
        numQuestions: numQuestions !== undefined ? Number(numQuestions) : undefined,
        startAt: startAt === undefined ? undefined : (startAt ? new Date(startAt) : null),
        endAt: endAt === undefined ? undefined : (endAt ? new Date(endAt) : null),
        isPublished: isPublished === undefined ? undefined : !!isPublished,
      },
    });

    res.json(row);
  } catch (e) {
    console.error("admin patch exam", e);
    res.status(500).json({ error: e.message });
  }
});

// delete
r.delete("/:id", async (req, res) => {
  await prisma.exam.delete({ where: { id: Number(req.params.id) } });
  res.json({ ok: true });
});

export default r;

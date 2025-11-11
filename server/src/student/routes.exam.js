import { Router } from "express";
import { prisma } from "../db.js";

const r = Router();

// student: list currently available exams (published + window)
r.get("/available", async (_req, res) => {
  const now = new Date();
  const rows = await prisma.exam.findMany({
    where: {
      isPublished: true,
      OR: [
        { startAt: null, endAt: null },                        // no schedule
        { startAt: { lte: now }, endAt: null },               // started
        { startAt: null, endAt: { gte: now } },               // until end
        { AND: [{ startAt: { lte: now } }, { endAt: { gte: now } }] }, // between
      ],
    },
    orderBy: [{ startAt: "asc" }, { id: "desc" }],
  });
  res.json(rows);
});

// start an exam (checks time window)
r.post("/start", async (req, res) => {
  try {
    const { examId, userId } = req.body;
    const exam = await prisma.exam.findUnique({ where: { id: Number(examId) } });
    if (!exam) return res.status(404).json({ error: "Exam not found" });
    if (!exam.isPublished) return res.status(400).json({ error: "Not published" });

    const now = new Date();
    if (exam.startAt && now < exam.startAt) {
      return res.status(400).json({ error: "Exam not started yet" });
    }
    if (exam.endAt && now > exam.endAt) {
      return res.status(400).json({ error: "Exam has ended" });
    }

    const session = await prisma.examSession.create({
      data: { userId: Number(userId), examId: Number(examId), startTime: now },
    });

    // pick N random questions from exam.sectionIds
    const pool = await prisma.question.findMany({
      where: { sectionId: { in: exam.sectionIds } },
    });

    const selected = [...pool].sort(() => Math.random() - 0.5).slice(0, exam.numQuestions);
    for (let i = 0; i < selected.length; i++) {
      await prisma.examQuestion.create({
        data: {
          sessionId: session.id,
          questionId: selected[i].id,
          order: i + 1,
        },
      });
    }

    res.json({ sessionId: session.id, durationMin: exam.durationMin });
  } catch (e) {
    console.error("student start exam", e);
    res.status(500).json({ error: e.message });
  }
});

// fetch session detail + questions
r.get("/session/:id", async (req, res) => {
  const id = Number(req.params.id);
  const session = await prisma.examSession.findUnique({
    where: { id },
    include: {
      exam: true,
      ExamQuestion: { include: { question: true }, orderBy: { order: "asc" } },
    },
  });
  res.json(session);
});

// submit answers
r.post("/submit", async (req, res) => {
  try {
    const { sessionId, answers } = req.body;
    const entries = Object.entries(answers || {}).map(([qid, ans]) => ({
      sessionId: Number(sessionId),
      questionId: Number(qid),
      answer: typeof ans === "string" ? ans : JSON.stringify(ans),
    }));

    for (const row of entries) {
      await prisma.examQuestion.updateMany({
        where: { sessionId: row.sessionId, questionId: row.questionId },
        data: { answer: row.answer },
      });
    }

    await prisma.examSession.update({
      where: { id: Number(sessionId) },
      data: { status: "COMPLETED", endTime: new Date() },
    });

    res.json({ ok: true });
  } catch (e) {
    console.error("student submit", e);
    res.status(500).json({ error: e.message });
  }
});

export default r;

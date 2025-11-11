import { Router } from "express";
import { prisma } from "../db.js";
import { io } from "../sockets.js";

const r = Router();

// any of these count as violations
const VIOLATION_TYPES = new Set([
  "TAB_SWITCH",
  "FULLSCREEN_EXIT",
  "BLOCKED_SHORTCUT",
  "VISIBILITY",
]);

const LIMIT = Number(process.env.VIOLATION_LIMIT || 3);

// receive a proctor event from student
r.post("/event", async (req, res) => {
  try {
    const { sessionId, type, detail } = req.body;
    if (!sessionId || !type) {
      return res.status(400).json({ error: "Missing sessionId/type" });
    }

    const ev = await prisma.proctorEvent.create({
      data: { sessionId, type, detail },
    });

    // stream to admins
    io.to("role-ADMIN").emit("proctor:event", {
      id: ev.id,
      sessionId,
      type,
      detail,
      createdAt: ev.createdAt,
    });

    // count violations & possibly auto-pause
    if (VIOLATION_TYPES.has(type)) {
      const count = await prisma.proctorEvent.count({
        where: { sessionId, type: { in: Array.from(VIOLATION_TYPES) } },
      });

      // update student's HUD
      io.to(`session-${sessionId}`).emit("proctor:violation_count", {
        sessionId,
        count,
        limit: LIMIT,
      });

      if (count >= LIMIT) {
        await prisma.examSession.update({
          where: { id: sessionId },
          data: { status: "PAUSED" },
        });

        // notify admin & student
        io.to("role-ADMIN").emit("proctor:session_paused", {
          sessionId,
          reason: "Violation limit reached",
          count,
        });
        io.to(`session-${sessionId}`).emit("session:status", {
          sessionId,
          status: "PAUSED",
          reason: "Violation limit reached",
        });
      }
    }

    res.json({ ok: true });
  } catch (e) {
    console.error("proctor/event error", e);
    res.status(500).json({ error: e.message });
  }
});

export default r;

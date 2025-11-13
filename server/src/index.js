console.log("✅ Backend started. Waiting for API calls...");

import express from "express";
import cors from "cors";
import http from "http";
import { PORT, CORS_ORIGIN } from "./config.js";
import { auth, requireRole } from "./auth/middleware.js";
import authRoutes from "./auth/routes.js";
import sectionsRoutes from "./admin/routes.sections.js";
import questionsRoutes from "./admin/routes.questions.js";
import examsRoutes from "./admin/routes.exams.js";
import studentExamRoutes from "./student/routes.exam.js";
import studentProctorRoutes from "./student/routes.proctor.js";
import { setupSocket  } from "./sockets.js";

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: "2mb" }));

app.get("/", (req, res) => {
  res.send("✅ ProctorX API is running");
});

app.use("/auth", authRoutes);

// Admin routes
app.use("/admin/sections", auth(true), requireRole("ADMIN"), sectionsRoutes);
app.use("/admin/questions", auth(true), requireRole("ADMIN"), questionsRoutes);
app.use("/admin/exams", auth(true), requireRole("ADMIN"), examsRoutes);

// Student routes
app.use("/student/exam", auth(true), studentExamRoutes);
app.use("/student/proctor", studentProctorRoutes);

const server = http.createServer(app);
const io = setupSocket(server, CORS_ORIGIN);
app.set("io", io);

server.listen(PORT, () => {
  console.log(`🚀 Backend running at http://localhost:${PORT}`);
});

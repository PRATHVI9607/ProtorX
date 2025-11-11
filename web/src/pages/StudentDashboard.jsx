// web/src/pages/StudentDashboard.jsx
import React, { useEffect, useRef, useState } from "react";
import ThemeToggle from "../components/ThemeToggle.jsx";
import { Api, logout } from "../api.js";
import { io } from "socket.io-client";

/* ─────────────────────────────
   SIDEBAR (Student)
────────────────────────────── */
function SidebarStudent() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="logo"></div>
        <h2>ProctorX · Student</h2>
      </div>

      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="tag">Neon Glass</span>
        <ThemeToggle />
      </div>

      <div className="row" style={{ marginTop: "auto" }}>
        <button className="nav-item" onClick={logout}>🚪 Logout</button>
      </div>
    </aside>
  );
}

/* ─────────────────────────────
   STUDENT DASHBOARD MAIN
────────────────────────────── */
export default function StudentDashboard() {

  const [exams, setExams] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [duration, setDuration] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [questions, setQuestions] = useState([]);
  const answersRef = useRef({});

  /* Load available exams on entry */
  useEffect(() => {
    Api.availableExams().then(setExams);
  }, []);

  /* Start Exam */
  async function start(examId) {
    const { sessionId, durationMin } = await Api.startExam(examId);

    setSessionId(sessionId);
    setDuration(durationMin);
    setTimeLeft(durationMin * 60);

    const socket = io(import.meta.env.VITE_API_URL, { transports: ["websocket"] });
    socket.emit("join-session", sessionId);
    socket.on("session:status", ({ status }) => {
      if (status === "CANCELLED") {
        alert("🚨 Admin cancelled your exam.");
        location.reload();
      }
      if (status === "PAUSED") alert("⏸ Exam paused by admin");
      if (status === "ACTIVE") alert("▶ Exam resumed");
    });

    try {
      await document.documentElement.requestFullscreen();
    } catch {}

    Api.proctorEvent({
      sessionId,
      type: "FULLSCREEN_ENTER",
      detail: "entered fullscreen",
    });

    const ses = await Api.getSession(sessionId);
    setQuestions(ses.ExamQuestion.map((q) => q.question));
  }

  /* TIMER */
  useEffect(() => {
    if (!sessionId || timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft((v) => v - 1), 1000);
    return () => clearInterval(t);
  }, [sessionId, timeLeft]);

  useEffect(() => {
    if (sessionId && timeLeft === 0) submit();
  }, [timeLeft, sessionId]);

  /* PROCTORING EVENTS */
  useEffect(() => {
    if (!sessionId) return;

    const send = (type, detail) =>
      Api.proctorEvent({ sessionId, type, detail }).catch(() => {});

    const blur = () => send("TAB_SWITCH", "Tab switched");
    const hide = () => send("VISIBILITY", "Window hidden");

    const fullScrChange = () => {
      if (!document.fullscreenElement) {
        send("FULLSCREEN_EXIT", "Exited fullscreen");
        alert("⚠ Fullscreen exit detected. Admin notified.");
        document.documentElement.requestFullscreen().catch(() => {});
      }
    };

    const keyblock = (e) => {
      if (
        e.ctrlKey ||
        e.key === "Escape" ||
        e.key === "F11" ||
        e.key.includes("Tab")
      ) {
        e.preventDefault();
        send("BLOCKED_SHORTCUT", e.key);
      }
    };

    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", hide);
    document.addEventListener("fullscreenchange", fullScrChange);
    window.addEventListener("keydown", keyblock);

    return () => {
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", hide);
      document.removeEventListener("fullscreenchange", fullScrChange);
      window.removeEventListener("keydown", keyblock);
    };
  }, [sessionId]);

  /* SUBMIT EXAM */
  async function submit() {
    await Api.submit({
      sessionId,
      answers: answersRef.current,
    });
    alert("✅ Exam submitted!");
    location.reload();
  }

  /* ───────────────────────────────────────
     SCREEN 1: Exam selection
  ─────────────────────────────────────── */
  if (!sessionId)
    return (
      <div className="app">
        <div className="menu-btn" onClick={() => {
          document.querySelector(".sidebar").classList.toggle("show");
        }}>☰</div>

        <SidebarStudent />

        <main className="content">
          <div className="panel">
            <h2>Available Exams</h2>
            {exams.length === 0 && <div className="tag">No exams assigned</div>}

            {exams.map((e) => (
              <div key={e.id} className="panel">
                <b>{e.name}</b>
                <span className="tag">{e.durationMin} mins</span>
                <span className="tag">{e.numQuestions} questions</span>
                <button className="btn" onClick={() => start(e.id)}>
                  Start Exam
                </button>
              </div>
            ))}
          </div>
        </main>

        <style>{css}</style>
      </div>
    );

  /* ───────────────────────────────────────
     SCREEN 2: Exam running
  ─────────────────────────────────────── */
  return (
    <div className="app">

      <div className="menu-btn" onClick={() => {
        document.querySelector(".sidebar").classList.toggle("show");
      }}>☰</div>

      <SidebarStudent />

      <main className="content">
        <div className="panel neon">
          <h2>⏳ Exam Running</h2>
          <h3>{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}</h3>
        </div>

        {questions.map((q, idx) => (
          <div key={q.id} className="panel">
            <b>Q{idx + 1}. {q.text}</b>

            {q.type === "MCQ" ? (
              q.options.choices.map((opt) => (
                <label key={opt} className="row">
                  <input
                    type="radio"
                    name={q.id}
                    onChange={() => (answersRef.current[q.id] = opt)}
                  />
                  <span>{opt}</span>
                </label>
              ))
            ) : (
              <textarea
                className="input"
                rows="3"
                onChange={(e) => (answersRef.current[q.id] = e.target.value)}
              />
            )}
          </div>
        ))}

        <button className="btn" onClick={submit}>
          ✅ Submit Exam
        </button>
      </main>

      <style>{css}</style>
    </div>
  );
}

/* ─────────────────────────────
   INLINE CSS (ONE FILE ONLY)
────────────────────────────── */
const css = `
:root {
  --glass: rgba(255,255,255,0.15);
  --card: rgba(0,0,0,0.35);
  --blue: #00e5ff;
  --purple: #9d4edd;
}

* { margin: 0; padding: 0; box-sizing: border-box; }
body, html, .app { height: 100%; background: #020617; color: white; }

.app { display: flex; }

.sidebar {
  width: 260px;
  padding: 20px;
  background: var(--card);
  border-right: 1px solid var(--glass);
  backdrop-filter: blur(20px);
  display: flex;
  flex-direction: column;
  transition: all .3s;
}
.sidebar.show { transform: translateX(0); }

.menu-btn {
  display: none;
  position: fixed;
  left: 10px;
  top: 10px;
  font-size: 28px;
  cursor: pointer;
  z-index: 999;
}

.brand h2 { margin-bottom: 30px; }

.nav-item, .btn {
  cursor: pointer;
  background: var(--blue);
  padding: 8px 14px;
  border: none;
  border-radius: 8px;
}

.content { flex: 1; padding: 30px; overflow: auto; }

.panel {
  padding: 20px;
  margin-bottom: 20px;
  background: var(--glass);
  border: 1px solid var(--glass);
  border-radius: 14px;
  backdrop-filter: blur(14px);
}

.input {
  width: 100%;
  padding: 6px;
  background: rgba(255,255,255,0.05);
  border-radius: 6px;
  border: 1px solid rgba(255,255,255,0.2);
}

.tag {
  padding: 2px 8px;
  background: var(--purple);
  border-radius: 6px;
  font-size: 12px;
  margin-right: 8px;
}

/* Mobile */
@media (max-width: 700px) {
  .menu-btn { display: block; }
  .sidebar { position: fixed; left: -280px; top: 0; bottom: 0; }
  .sidebar.show { left: 0; }
}
`;

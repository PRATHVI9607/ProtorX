// web/src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import ThemeToggle from "../components/ThemeToggle.jsx";
import { Api, logout } from "../api.js";
import { io } from "socket.io-client";

/* ─────────────────────────────
   REUSABLE CARD COMPONENT
────────────────────────────── */
function Card({ title, children }) {
  return (
    <div className="card glass">
      {title && <h2 className="card-title">{title}</h2>}
      {children}
    </div>
  );
}

/* ─────────────────────────────
   SIDEBAR — ADMIN
────────────────────────────── */
function SidebarAdmin({ tab, setTab }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <h2>ProctorX · Admin</h2>
      </div>

      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="tag">Neon Glass</span>
        <ThemeToggle />
      </div>

      <div className="side-buttons">
        <button className={tab === "monitor" ? "tab active" : "tab"} onClick={() => setTab("monitor")}>📡 Monitor</button>
        <button className={tab === "sections" ? "tab active" : "tab"} onClick={() => setTab("sections")}>📁 Sections</button>
        <button className={tab === "questions" ? "tab active" : "tab"} onClick={() => setTab("questions")}>❓ Questions</button>
        <button className={tab === "exams" ? "tab active" : "tab"} onClick={() => setTab("exams")}>📘 Exams</button>
      </div>

      <button className="logout btn-danger" onClick={logout}>🚪 Logout</button>
    </aside>
  );
}

/* ─────────────────────────────
   MAIN DASHBOARD COMPONENT
────────────────────────────── */
export default function AdminDashboard() {
  const [tab, setTab] = useState("monitor");
  const [sections, setSections] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [events, setEvents] = useState([]);

  /** Section form */
  const [sectionName, setSectionName] = useState("");

  /** Question form */
  const [qText, setQText] = useState("");
  const [qType, setQType] = useState("MCQ");
  const [qOptions, setQOptions] = useState(["", "", "", ""]);
  const [qAnswer, setQAnswer] = useState("");

  /** Exam form */
  const [exams, setExams] = useState([]);
  const [exName, setExName] = useState("");
  const [exDuration, setExDuration] = useState("");
  const [exNumQ, setExNumQ] = useState("");
  const [exSections, setExSections] = useState([]);
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [isPublished, setIsPublished] = useState(false);

  /* Load initial */
  useEffect(() => {
    Api.sections.get().then(setSections);
    Api.questions.get().then(setQuestions);
    Api.exams.get().then(setExams);

    const socket = io(import.meta.env.VITE_API_URL, { transports: ["websocket"] });
    socket.on("proctor-event", (event) => {
      setEvents((prev) => [event, ...prev]);
    });
  }, []);

  /* ─────────────────────────────
     SECTION: Create section
  ───────────────────────────── */
  async function saveSection() {
    if (!sectionName.trim()) return;
    const newOne = await Api.sections.create(sectionName);
    setSections([...sections, newOne]);
    setSectionName("");
  }

  /* ─────────────────────────────
     QUESTION: Save question
  ───────────────────────────── */
  async function saveQuestion() {
    if (!qText.trim() || !qAnswer.trim()) return;

    const q = await Api.questions.create({
      text: qText,
      type: qType,
      sectionId: sections[0]?.id,
      options: qType === "MCQ" ? { choices: qOptions } : null,
      answer: qAnswer,
    });

    setQuestions([...questions, q]);
    setQText("");
    setQAnswer("");
    setQOptions(["", "", "", ""]);
  }

  const toggleSectionPick = (id) =>
    exSections.includes(id)
      ? setExSections(exSections.filter((s) => s !== id))
      : setExSections([...exSections, id]);

  /* ─────────────────────────────
     EXAM: Create Exam
  ───────────────────────────── */
  async function createExam() {
    const newExam = await Api.exams.create({
      name: exName,
      durationMin: parseInt(exDuration),
      numQuestions: parseInt(exNumQ),
      sectionIds: exSections,
      startAt,
      endAt,
      isPublished,
    });

    setExams([...exams, newExam]);
    setExName("");
    setExDuration("");
    setExNumQ("");
    setStartAt("");
    setEndAt("");
    setExSections([]);
  }

  return (
    <div className="app">

      <div className="menu-btn" onClick={() => {
        document.querySelector(".sidebar").classList.toggle("show");
      }}>☰</div>

      <SidebarAdmin tab={tab} setTab={setTab} />

      <main className="content">

        {/* ─────────── MONITOR TAB ─────────── */}
        {tab === "monitor" && (
          <Card title="Live Monitor — Violations">
            {events.length === 0 ? (
              <p className="tag">No proctoring events yet</p>
            ) : (
              events.map((e, i) => (
                <div key={i} className="event-item">
                  ⚠ {e.type} – {e.detail}
                </div>
              ))
            )}
          </Card>
        )}

        {/* ─────────── SECTIONS TAB ─────────── */}
        {tab === "sections" && (
          <Card title="Manage Question Sections">
            <input className="input" placeholder="Enter section name"
              value={sectionName} onChange={(e) => setSectionName(e.target.value)}
            />
            <button className="btn" onClick={saveSection}>Add</button>

            <div className="list">
              {sections.map((s) => (
                <span key={s.id} className="tag">{s.name}</span>
              ))}
            </div>
          </Card>
        )}

        {/* ─────────── QUESTIONS TAB ─────────── */}
        {tab === "questions" && (
          <Card title="Create Question">
            <label>Question</label>
            <input className="input" value={qText} onChange={(e) => setQText(e.target.value)} />

            <label>Correct Answer</label>
            <input className="input" value={qAnswer} onChange={(e) => setQAnswer(e.target.value)} />

            <button className="btn" onClick={saveQuestion}>Save Question</button>

            <h3>All Questions</h3>
            <div className="list">
              {questions.map((q) => (
                <div key={q.id}>{q.text}</div>
              ))}
            </div>
          </Card>
        )}

        {/* ─────────── EXAMS TAB ─────────── */}
        {tab === "exams" && (
          <div className="exams-grid">

            <Card title="Create Exam">
              <input className="input" placeholder="Exam name"
                value={exName} onChange={(e) => setExName(e.target.value)}
              />

              <label>Duration (mins)</label>
              <input className="input" type="number" value={exDuration} onChange={(e) => setExDuration(e.target.value)} />

              <label>Question count</label>
              <input className="input" type="number" value={exNumQ} onChange={(e) => setExNumQ(e.target.value)} />

              <label>Start At</label>
              <input className="input" type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} />

              <label>End At</label>
              <input className="input" type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} />

              <button className="btn" onClick={createExam}>Create Exam</button>
            </Card>

            <Card title="All Exams">
              <div className="list">
                {exams.map((ex) => (
                  <div key={ex.id} className="exam-card">
                    <div>
                      <b>{ex.name}</b>
                      <div className="tag">⏱ {ex.durationMin} mins</div>
                      <div className="tag">{new Date(ex.startAt).toLocaleString()}</div>
                    </div>

                    <button className="delete-btn" onClick={() => Api.exams.del(ex.id)}>
                      🗑
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

      </main>

      {/* INLINE CSS — ENTIRE UI */}
      <style>{css}</style>
    </div>
  );
}

/* ─────────────────────────────
   INLINE CSS (GLASS + NEON + MOBILE)
────────────────────────────── */
const css = `
:root {
  --glass: rgba(255, 255, 255, 0.16);
  --card: rgba(0, 0, 0, 0.4);
  --neon: #00eaff;
  --purple: #9d4edd;
}

body, html, .app {
  margin: 0;
  height: 100%;
  background: #020617;
  color: white;
  font-family: 'Inter', sans-serif;
}

.app { display: flex; }

/* Sidebar */
.sidebar {
  width: 260px;
  padding: 22px;
  background: var(--card);
  border-right: 1px solid var(--glass);
  backdrop-filter: blur(20px);
  display: flex;
  flex-direction: column;
}

.tab {
  padding: 12px;
  margin-top: 8px;
  text-align: left;
  border-radius: 10px;
  background: rgba(255,255,255,0.05);
}

.active { background: var(--purple); }

/* Main Panel */
.content {
  flex: 1;
  padding: 30px;
  overflow-y: auto;
}

.card {
  margin-bottom: 20px;
  padding: 22px;
  border-radius: 16px;
}

.glass {
  background: var(--glass);
  border: 1px solid rgba(255,255,255,0.25);
  backdrop-filter: blur(18px);
}

.input {
  width: 100%;
  padding: 10px;
  margin: 6px 0 14px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.3);
  background: rgba(255,255,255,0.07);
}

.btn {
  padding: 10px 14px;
  background: var(--purple);
  border-radius: 8px;
  cursor: pointer;
  margin-top: 4px;
}

.btn-danger {
  margin-top: auto;
  background: #e63946;
  padding: 12px;
  border-radius: 10px;
}

.tag {
  background: var(--neon);
  padding: 4px 8px;
  border-radius: 6px;
  margin-top: 4px;
  display: inline-block;
}

.list {
  margin-top: 10px;
}

.exam-card {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background: rgba(255,255,255,0.05);
  border-radius: 10px;
  margin-bottom: 6px;
}

.delete-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 20px;
}

/* MOBILE */
.menu-btn {
  display: none;
  position: fixed;
  left: 12px;
  top: 12px;
  font-size: 28px;
  cursor: pointer;
}

@media (max-width: 700px) {
  .menu-btn { display: block; }
  .sidebar {
    position: fixed;
    left: -280px;
    top: 0;
    bottom: 0;
    transition: all .3s;
  }
  .sidebar.show { left: 0; }
}
`;

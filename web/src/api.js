export const BASE = "http://localhost:8080";

async function j(method, url, body) {
  const res = await fetch(`${BASE}${url}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const Api = {
  // ✅ AUTH ROUTES
  register: (email, password, name, year, department) =>
    j("POST", "/auth/register", { email, password, name, year, department }),

  login: (email, password) =>
    j("POST", "/auth/login", { email, password }),

  logout: () => j("POST", "/auth/logout"),

  // ✅ ADMIN ROUTES
  sections: {
    list: () => fetch(`${BASE}/admin/sections`).then((r) => r.json()),
    add: (name) => j("POST", "/admin/sections", { name }),
    del: (id) => j("DELETE", `/admin/sections/${id}`),
  },

  questions: {
    list: (sectionId) =>
      fetch(`${BASE}/admin/questions?sectionId=${sectionId}`).then((r) => r.json()),
    add: (q) => j("POST", "/admin/questions", q),
    del: (id) => j("DELETE", `/admin/questions/${id}`),
  },

  exams: {
    list: () => fetch(`${BASE}/admin/exams`).then((r) => r.json()),
    create: (payload) => j("POST", "/admin/exams", payload), // payload includes startAt, endAt, isPublished
    update: (id, payload) => j("PATCH", `/admin/exams/${id}`, payload),
    del: (id) => j("DELETE", `/admin/exams/${id}`),
  },

  // ✅ STUDENT ROUTES
  student: {
    available: () =>
      fetch(`${BASE}/student/exam/available`).then((r) => r.json()),
    start: (examId, userId) =>
      j("POST", "/student/exam/start", { examId, userId }),
    session: (sid) =>
      fetch(`${BASE}/student/exam/session/${sid}`).then((r) => r.json()),
    submit: (payload) => j("POST", "/student/exam/submit", payload),
    proctor: (ev) => j("POST", "/student/proctor/event", ev),
  },
};

// --- SESSION HELPERS ---
export function setSession(data) {
  localStorage.setItem("session", JSON.stringify(data));
}

export function getSession() {
  const data = localStorage.getItem("session");
  return data ? JSON.parse(data) : null;
}

export function logout() {
  localStorage.removeItem("session");
}

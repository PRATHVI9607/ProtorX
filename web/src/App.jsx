import React from "react";
import Login from "./pages/Login.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import StudentDashboard from "./pages/StudentDashboard.jsx";

export default function App() {
  const sess = JSON.parse(localStorage.getItem("session") || "{}");
  if (!sess?.token) return (
    <>
      <div className="bg-orb"></div>
      <Login />
    </>
  );
  return (
    <>
      <div className="bg-orb"></div>
      {sess.role === "ADMIN" ? <AdminDashboard /> : <StudentDashboard />}
    </>
  );
}

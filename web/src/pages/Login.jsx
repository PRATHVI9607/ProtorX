import React, { useState } from "react";
import ThemeToggle from "../components/ThemeToggle.jsx";
import { Api, setSession } from "../api.js";

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [department, setDepartment] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    try {
      if (isRegister) {
        await Api.register({
          email,
          password,
          name,
          year: Number(year) || null,
          department,
        });
        alert("Registered. Please login.");
        setIsRegister(false);
      } else {
        const data = await Api.login(email, password);
        setSession(data);
        location.reload();
      }
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="app" style={{ gridTemplateColumns: "1fr" }}>
      <div className="content" style={{ display: "grid", placeItems: "center" }}>
        <div className="panel" style={{ width: 420, maxWidth: "92vw" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="row">
              <div className="logo" />
              <h2 style={{ margin: 0 }}>ProctorX</h2>
            </div>
            <ThemeToggle />
          </div>
          <div className="space" />
          <h3 style={{ marginTop: 0 }}>
            {isRegister ? "Student Registration" : "Sign in"}
          </h3>
          <form onSubmit={onSubmit}>
            {isRegister && (
              <>
                <input
                  className="input"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <div className="space" />
                <input
                  className="input"
                  placeholder="Year (1..4)"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                />
                <div className="space" />
                <input
                  className="input"
                  placeholder="Department (CSE/AIML/MECH/...)"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
                <div className="space" />
              </>
            )}

            <input
              className="input"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div className="space" />
            <input
              className="input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="space" />
            <button className="btn" style={{ width: "100%" }}>
              {isRegister ? "Create Account" : "Sign in"}
            </button>
          </form>
          <div className="space" />
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="tag">Neon Holographic UI</span>
            <button
              className="nav-item"
              onClick={() => setIsRegister((v) => !v)}
            >
              {isRegister ? "Have an account? Sign in" : "New student? Register"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      alert("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div style={{ maxWidth: 420, margin: "30px auto" }} className="card">
        <h2>Login</h2>
        <form className="form" onSubmit={submit}>
          <input
            className="input"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
            <Link to="/signup">Create Account</Link>

            <button className="btn primary" type="submit" disabled={loading}>
              {loading ? "Please wait..." : "Login"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

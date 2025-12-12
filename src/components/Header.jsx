import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Header() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header>
      <div className="container">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div className="header-brand">
            <h1>CodeRank</h1>
            <div className="small" style={{ marginLeft: 10 }}>
              Run code • real-time logs
            </div>
          </div>
          <div className="header-actions">
            <a
              className="btn"
              href="/mnt/data/CodeRank.pptx (6).pdf"
              target="_blank"
              rel="noreferrer"
            >
              Specs
            </a>
            {user ? (
              <>
                <div className="small">Hello, {user.name}</div>
                <button
                  className="btn"
                  onClick={() => {
                    logout();
                    nav("/");
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <button className="btn">Login</button>
                </Link>
                <Link to="/register">
                  <button className="btn primary">Sign up</button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

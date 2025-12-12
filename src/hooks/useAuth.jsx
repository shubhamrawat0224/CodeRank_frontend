import React, { createContext, useContext, useState, useEffect } from "react";
import {
  getToken,
  saveToken,
  clearToken,
  saveUser,
  getUser,
} from "../services/auth";
import api from "../services/api";
import { connectSocket, disconnectSocket } from "../services/socket";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getUser());
  const [token, setToken] = useState(() => getToken());
  const [loading, setLoading] = useState(true);

  // Auto-authenticate using stored token
  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get("/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        saveUser(res.data);
        setUser(res.data);

        connectSocket(token); // pass token for auth
      } catch (err) {
        console.error("Token invalid → logging out");
        logout();
      }

      setLoading(false);
    }

    loadUser();
  }, [token]);

  // Login function
  const login = async (email, password) => {
    const res = await api.post("/users/login", { email, password });

    const { token: t, user } = res.data;

    if (t) {
      saveToken(t);
      saveUser(user);

      setToken(t);
      setUser(user);

      connectSocket(t);
    }

    return user;
  };

  // Register function
  const register = async (name, email, password) => {
    await api.post("/users/register", { name, email, password });
    return true; // user then goes to login page
  };

  const logout = () => {
    clearToken();
    saveUser(null);
    setUser(null);
    setToken(null);
    disconnectSocket();
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

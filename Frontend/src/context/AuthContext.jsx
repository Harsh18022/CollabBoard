import { createContext, useCallback, useEffect, useState, useContext } from "react";
import API from "../api/axios";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  // Changes some of the saved details, such as the name or photo
  const updateUser = useCallback((changes) => {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...changes };
      localStorage.setItem("user", JSON.stringify(next));
      return next;
    });
  }, []);

  // Picks up a name or photo that was changed on another device
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    API.get("/users/me")
      .then(({ data }) => {
        if (localStorage.getItem("token") === token) updateUser({ name: data.name, photo: data.photo });
      })
      .catch(() => {}); // the page itself reports connection and login problems
  }, [updateUser]);

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
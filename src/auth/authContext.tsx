// src/context/AuthProvider.tsx
import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import api from "../api/auth";

/** Public shape of the user object (adjust to your backend) */
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

/** Context value */
interface AuthContextValue {
  user: User | null;
  loading: boolean;
  /** Call after a successful login */
  setUser: (user: User) => void;
  /** Global logout – clears cookie + local state */
  logout: () => Promise<void>;
}

/** ------------------------------------------------------------------ */
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/** ------------------------------------------------------------------ */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // initial fetch
  const [error, setError] = useState<string | null>(null);
  
  /** On mount we ask the backend for the current session (if any) */
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await api.get<User>("/auth/me");
        setUser(data);
        setError(null);
      } catch (error: any) {
        setUser(null);
        if (error.response?.status === 401) {
          // Handle unauthorized access
        } else {
          setError('Failed to fetch user data');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  /** Logout – uses backend route that clears the HttpOnly JWT cookie */
  const logout = async () => {
    setLoading(true);
    try {
      await api.post("/auth/logout");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextValue = {
    user,
    loading,
    setUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/** ------------------------------------------------------------------ */
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};

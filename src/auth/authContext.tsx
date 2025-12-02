// src/context/AuthProvider.tsx
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import api from "../api/auth";
import { useNavigate } from "react-router-dom";

/** Public shape of the user object (adjust to your backend) */
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

/** Context value */
interface AuthContextValue {
  user: User | null;
  loading: boolean;
  /** Call after a successful login */
  setUser: (user: User) => void;
  /** Global logout – clears cookie + local state */
  logout: () => Promise<void>;
  /** Update user profile */
  updateProfile: (profileData: Partial<Pick<User, 'firstName' | 'lastName' | 'phone'>>) => Promise<void>;
  /** Auth modal state */
  showAuthModal: boolean;
  openAuthModal: (redirectPath?: string) => void;
  closeAuthModal: () => void;
  /** Path to redirect to after successful login */
  redirectAfterLogin: string | null;
}

/** ------------------------------------------------------------------ */
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/** ------------------------------------------------------------------ */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // initial fetch
  const [error, setError] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [redirectAfterLogin, setRedirectAfterLogin] = useState<string | null>(null);
  const navigate = useNavigate();

  /** On mount we ask the backend for the current session (if any) */
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await api.get<User>("api/auth/me");
        setUser(data);
        setError(null);
      } catch (error: any) {
        setUser(null);
        if (error.response?.status === 401) {
          // Handle unauthorized access
        } else {
          setError("Failed to fetch user data");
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
      const response = await api.post(
        `${import.meta.env.VITE_REACT_APP_API_URL}/api/auth/logout`
      );

      if (response.status === 200) {
        setUser(null);
        // Clear any local storage data
        localStorage.removeItem("userData");
        // Redirect to login page
        navigate("/");
      }
    } catch (error: any) {
      console.error("Logout failed:", error);
      // Even if API fails, clear local user data
      setUser(null);
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const openAuthModal = (redirectPath?: string) => {
    if (redirectPath) {
      setRedirectAfterLogin(redirectPath);
    }
    setShowAuthModal(true);
  };

  const closeAuthModal = () => {
    setShowAuthModal(false);
    // Clear redirect path when modal is closed
    setRedirectAfterLogin(null);
  };

  const updateProfile = async (
    profileData: Partial<Pick<User, 'firstName' | 'lastName' | 'phone'>>
  ) => {
    try {
      const { updateProfile: updateProfileAPI } = await import("../api/auth");
      const updatedUser = await updateProfileAPI(profileData);
      setUser(updatedUser);
    } catch (error: any) {
      console.error("Failed to update profile:", error);
      throw error;
    }
  };

  const value: AuthContextValue = {
    user,
    loading,
    setUser,
    logout,
    updateProfile,
    showAuthModal,
    openAuthModal,
    closeAuthModal,
    redirectAfterLogin,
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

"use client";

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { useRouter } from "next/navigation";
import * as authApi from "@/lib/api/auth";
import type { User } from "@/lib/api/types";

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

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [redirectAfterLogin, setRedirectAfterLogin] = useState<string | null>(null);
  const router = useRouter();

  /** On mount we ask the backend for the current session (if any) */
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await authApi.getCurrentUser();
        setUser(userData);
      } catch (error: any) {
        setUser(null);
        if (error.response?.status !== 401) {
          console.error("Failed to fetch user data:", error);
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
      await authApi.logout();
      setUser(null);
      router.push("/");
    } catch (error: any) {
      console.error("Logout failed:", error);
      // Even if API fails, clear local user data
      setUser(null);
      router.push("/");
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
    setRedirectAfterLogin(null);
  };

  const updateProfile = async (
    profileData: Partial<Pick<User, 'firstName' | 'lastName' | 'phone'>>
  ) => {
    try {
      const updatedUser = await authApi.updateProfile(profileData);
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

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};

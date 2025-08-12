"use client";

import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartContext";
import axios from "axios";

// --- STEP 1: Standardize the User interface. Remove 'location'. ---
export interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string | null;
  role: 'user' | 'farmer' | 'veterinarian' | 'admin';
  address?: string; // We will use 'address' consistently.
  specialization?: string[];
  availability?: string;
  photoUrl?: string;
  token: string;
}

interface AuthContextType {
  user: User | null;
  login: (userData: Omit<User, "token">, token: string) => void;
  logout: () => void;
  updateUser: (updatedData: Partial<User>) => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const API_BASE_URL = "https://veteritech.onrender.com";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { clearCart } = useCart();

  // --- STEP 2: Make the useEffect hook robust. Fetch fresh profile from server. ---
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem("authToken");
      if (token) {
        try {
          // Use the token to get the LATEST user profile from the server
          const response = await axios.get(`${API_BASE_URL}/auth/profile`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          // The response.data has the full user profile (including 'address')
          const fullUser: User = { ...response.data, token };

          setUser(fullUser);
          // Store the full, correct user object in localStorage
          localStorage.setItem("userData", JSON.stringify(fullUser));
        } catch (error) {
          console.error(
            "Auth token is invalid or expired, logging out.",
            error
          );
          logout(); // Clears invalid token and data
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // The empty dependency array is correct here, it should only run once.

  // --- STEP 3: Simplify the login function. No more renaming. ---
  const login = (userDataFromApi: Omit<User, "token">, token: string) => {
    // The user object is now perfect as-is. Just add the token.
    const completeUser: User = {
      ...userDataFromApi,
      token: token,
    };

    setUser(completeUser);
    localStorage.setItem("userData", JSON.stringify(completeUser)); // Store the whole object
    localStorage.setItem("authToken", token);

    switch (userDataFromApi.role) {
      case "farmer":
        router.push("/farmer/dashboard");
        break;
      case "veterinarian":
        router.push("/veterinarian/dashboard");
        break;
      case "admin":
        router.push("/adminDashboard/admin");
        break;
      default:
        router.push("/");
    }
  };

  // --- STEP 4: Simplify the updateUser function. ---
  const updateUser = (updatedData: Partial<User>) => {
    setUser((currentUser) => {
      if (!currentUser) return null;

      // Merge the old state with the new data. Simple and clean.
      const newUserState = { ...currentUser, ...updatedData };

      // Save the updated, complete user object back to localStorage.
      localStorage.setItem("userData", JSON.stringify(newUserState));

      return newUserState;
    });
  };

  const logout = () => {
    clearCart();
    localStorage.removeItem("userData");
    localStorage.removeItem("authToken");
    setUser(null);
    router.push("/login");
  };

  const value = {
    user,
    login,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isLoading,
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg font-semibold text-gray-700">
          Loading Application...
        </p>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

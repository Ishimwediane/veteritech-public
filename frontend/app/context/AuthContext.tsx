'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart, CartItem } from './CartContext';
import { jwtDecode } from 'jwt-decode';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'farmer' | 'veterinarian' | 'admin';
  purchaseHistory: number[];
}

interface AuthContextType {
  user: User | null;
  login: (userData: User, token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Utility to extract role from token (for future use)
export function getRoleFromToken(token: string): string | null {
  try {
    const decoded: any = jwtDecode(token);
    return decoded.role || null;
  } catch {
    return null;
  }
}

const AuthLogic = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { cart, setCart, clearCart } = useCart(); 

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setIsLoading(false);
  }, []);

  const login = async (userData: User, token: string) => {
    const guestCart: CartItem[] = JSON.parse(localStorage.getItem('veteri-tech-cart') || '[]');

    const savedCartFromDB: CartItem[] = [
    ]; 
    
    const combinedCartMap = new Map<number, CartItem>();

    savedCartFromDB.forEach(item => combinedCartMap.set(item.id, item));
    guestCart.forEach(item => combinedCartMap.set(item.id, item));
    
    const mergedCart = Array.from(combinedCartMap.values());

    setCart(mergedCart);
    
    
    localStorage.setItem('userData', JSON.stringify(userData));
    localStorage.setItem('authToken', token);
    setUser(userData);

    switch (userData.role) {
      case 'farmer':
        router.push('/farmer/dashboard');
        break;
      case 'veterinarian':
        router.push('/veterinarian/dashboard');
        break;
      case 'admin':
        router.push('/adminDashboard/admin');
        break;
      default:
        router.push('/products');
        break;
    }
  };

  const logout = () => {
    clearCart();
    
    localStorage.removeItem('userData');
    localStorage.removeItem('authToken');
    setUser(null);
    router.push('/login');
  };

  const value = { user, login, logout, isAuthenticated: !!user, isLoading };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  return <AuthLogic>{children}</AuthLogic>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from './CartContext'; 


export interface User {
  id(id: any): unknown;
  _id: string; 
  name: string;
  email: string;
  role: 'user' | 'farmer' | 'veterinarian' | 'admin';
  location?: string; 
  specialization?: string[];
  availability?: string;
  photoUrl?: string;
  token: string;
}

interface AuthContextType {
  user: User | null;
  login: (userData: Omit<User, 'token' | 'location'> & { address?: string }, token: string) => void;
  logout: () => void;
  updateUser: (updatedData: Partial<User>) => void; 
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { clearCart } = useCart(); 

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userDataString = localStorage.getItem('userData');

    if (token && userDataString) {
      try {
        const storedUser = JSON.parse(userDataString);
        
        const completeUserForState = { 
          ...storedUser, 
          token: token,
          location: storedUser.address 
        };
        delete completeUserForState.address; 
        
        setUser(completeUserForState);

      } catch (error) {
        console.error("Failed to parse user data from localStorage", error);
        localStorage.clear();
      }
    }
    setIsLoading(false);
  }, []);

  const login = (userDataFromApi: Omit<User, 'token' | 'location'> & { address?: string }, token: string) => {
    const { address, ...restOfUserData } = userDataFromApi;

    const completeUserForState: User = { 
      ...restOfUserData, 
      location: address, 
      token: token
    };
    setUser(completeUserForState);

    localStorage.setItem('userData', JSON.stringify(userDataFromApi));
    localStorage.setItem('authToken', token);
    
    switch (userDataFromApi.role) {
      case 'farmer': router.push('/farmer/dashboard'); break;
      case 'veterinarian': router.push('/veterinarian/dashboard'); break;
      case 'admin': router.push('/adminDashboard/admin'); break;
      default: router.push('/');
    }
  };

  const logout = () => {
    clearCart();
    localStorage.removeItem('userData');
    localStorage.removeItem('authToken');
    setUser(null);
    router.push('/login');
  };
  
  const updateUser = (updatedData: Partial<User>) => {
    setUser(currentUser => {
      if (!currentUser) return null;
      
      const newUserState = { ...currentUser, ...updatedData };

      const { token, location, ...userDataToStore } = newUserState;
      const finalDataForStorage = { ...userDataToStore, address: location };
      
      localStorage.setItem('userData', JSON.stringify(finalDataForStorage));
      
      return newUserState;
    });
  };

  const value = { user, login, logout, updateUser, isAuthenticated: !!user, isLoading };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading Application...</div>; 
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
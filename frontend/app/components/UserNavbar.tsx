'use client';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

export const UserNavbar = () => {
  const { user, logout } = useAuth();
  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/dashboard" className="font-bold text-xl text-green-700">
              Veter-Tech
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link href="/products" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700">Products</Link>
              <Link href="/cart" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700">My Cart</Link>
              <Link href="/profile" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700">My Profile</Link>
            </div>
          </div>
          <div className="flex items-center">
             <span className="text-sm text-gray-600 mr-4">Welcome, {user?.name}</span>
             <button onClick={logout} className="px-3 py-2 rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700">Logout</button>
          </div>
        </div>
      </div>
    </nav>
  );
};
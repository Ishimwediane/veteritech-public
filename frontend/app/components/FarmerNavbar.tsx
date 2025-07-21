'use client';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FaTractor } from 'react-icons/fa';

export const FarmerNavbar = () => {
  const { user, logout } = useAuth();
  return (
    <nav className="bg-green-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/farmer/dashboard" className="flex items-center text-white font-bold text-xl gap-2">
              <FaTractor />
              <span>Farmer's Hub</span>
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link href="/farmer/my-livestock" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-green-200 hover:border-green-300 hover:text-white transition-colors">
                My Livestock
              </Link>
              <Link href="/farmer/market" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-green-200 hover:border-green-300 hover:text-white transition-colors">
                Product Market
              </Link>
              <Link href="/farmer/consultations" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-green-200 hover:border-green-300 hover:text-white transition-colors">
                Consultations
              </Link>
            </div>
          </div>
          <div className="flex items-center">
             <span className="text-sm text-green-100 mr-4">Welcome, {user?.name}</span>
             <button onClick={logout} className="px-3 py-2 rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors">
                Logout
             </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
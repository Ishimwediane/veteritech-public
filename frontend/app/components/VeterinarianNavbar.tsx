'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FaStethoscope } from 'react-icons/fa';

export const VeterinarianNavbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-blue-800 text-white shadow-lg sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link href="/veterinarian/dashboard" className="flex items-center gap-3 text-2xl font-bold">
              <FaStethoscope />
              <span>Veterinarian Portal</span>
            </Link>
          </div>

          <div className="hidden md:block">
            <div className="ml-4 flex items-center md:ml-6">
              {user && (
                <div className="flex items-center gap-4">
                  <span className="font-medium">Welcome, {user.name}!</span>
                  <button
                    onClick={logout}
                    className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-bold hover:bg-red-700 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};
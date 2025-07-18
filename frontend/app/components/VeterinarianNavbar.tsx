'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FaStethoscope } from 'react-icons/fa';

export const VeterinarianNavbar = () => {
  const { user, logout } = useAuth();
  return (
    <nav className="shadow-lg" style={{ backgroundColor: '#032E15' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/veterinarian/dashboard" className="flex items-center text-white font-bold text-xl gap-2">
              <FaStethoscope />
              <span>Veterinarian Portal</span>
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link href="/veterinarian/dashboard/find-work" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-green-200 hover:border-green-300 hover:text-white transition-colors">
                Find Work
              </Link>
              <Link href="/veterinarian/dashboard/messages" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-green-200 hover:border-green-300 hover:text-white transition-colors">
                Messages
              </Link>
              <Link href="/veterinarian/dashboard/saved-jobs" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-green-200 hover:border-green-300 hover:text-white transition-colors">
                Saved Jobs
              </Link>
              <Link href="/veterinarian/dashboard/reports" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-green-200 hover:border-green-300 hover:text-white transition-colors">
                Reports
              </Link>
              <Link href="/veterinarian/dashboard/notifications" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-green-200 hover:border-green-300 hover:text-white transition-colors">
                Notifications
              </Link>
              <Link href="/veterinarian/dashboard/calendar" className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-green-200 hover:border-green-300 hover:text-white transition-colors">
                Calendar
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
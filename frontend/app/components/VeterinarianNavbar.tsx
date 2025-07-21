'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FaStethoscope, FaUserCircle } from 'react-icons/fa';

export const VeterinarianNavbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="shadow-md bg-[#032E15]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Corner - Veterinarian Portal */}
          <Link
            href="/veterinarian/dashboard"
            className="flex items-center text-white font-semibold text-lg gap-2"
          >
            <FaStethoscope className="text-amber-400 text-2xl" />
            <span className="text-xl">Veterinarian Portal</span>
          </Link>

          {/* Right Side - Navigation Links + User Info */}
          <div className="flex items-center space-x-6">
            <Link
              href="/veterinarian/dashboard/find-work"
              className="text-green-200 hover:text-white text-sm font-medium transition-colors"
            >
              Find Work
            </Link>
            <Link
              href="/veterinarian/dashboard/messages"
              className="text-green-200 hover:text-white text-sm font-medium transition-colors"
            >
              Messages
            </Link>
            <Link
              href="/veterinarian/dashboard/saved-jobs"
              className="text-green-200 hover:text-white text-sm font-medium transition-colors"
            >
              Saved Jobs
            </Link>
            <Link
              href="/veterinarian/dashboard/reports"
              className="text-green-200 hover:text-white text-sm font-medium transition-colors"
            >
              Reports
            </Link>

            {/* Profile Link */}
            <Link
              href="/veterinarian/dashboard/profile"
              className="flex items-center gap-2 text-green-100 text-sm hover:text-white transition-colors"
            >
              <FaUserCircle size={26} className="text-white" />
              <span>{user?.name}</span>
            </Link>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

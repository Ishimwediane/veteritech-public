'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FaStethoscope, FaUserCircle } from 'react-icons/fa';
import { useState, useEffect } from 'react'; 

export const VeterinarianNavbar = () => {
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };
  

  const AuthUIPlaceholder = () => (
    <div className="flex items-center space-x-6 relative animate-pulse">
      <div className="h-4 bg-gray-600 rounded w-20"></div>
      <div className="h-4 bg-gray-600 rounded w-20"></div>
      <div className="h-4 bg-gray-600 rounded w-20"></div>
      <div className="h-4 bg-gray-600 rounded w-20"></div>
      <div className="h-4 bg-gray-600 rounded w-20"></div>
      <div className="w-7 h-7 bg-gray-500 rounded-full"></div>
    </div>
  );


  return (
    <nav className="shadow-md bg-[#032E15]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link
            href="/veterinarian/dashboard"
            className="flex items-center text-white font-semibold text-lg gap-2"
          >
            <FaStethoscope className="text-amber-400 text-2xl" />
            <span className="text-xl">Veterinarian Portal</span>
          </Link>

         
          {isMounted && user ? (
            <div className="flex items-center space-x-6 relative">
                  <Link href="/veterinarian/dashboard" className="text-green-200 hover:text-white text-sm font-medium transition-colors">Dashboard</Link>
              <Link href="/veterinarian/dashboard/find-work" className="text-green-200 hover:text-white text-sm font-medium transition-colors">Find Work</Link>
              <Link href="/veterinarian/dashboard/messages" className="text-green-200 hover:text-white text-sm font-medium transition-colors">Messages</Link>
              <Link href="/veterinarian/dashboard/saved-jobs" className="text-green-200 hover:text-white text-sm font-medium transition-colors">Saved Jobs</Link>
              <Link href="/veterinarian/dashboard/reports" className="text-green-200 hover:text-white text-sm font-medium transition-colors">Reports</Link>
              <Link href="/veterinarian/dashboard/product" className="text-green-200 hover:text-white text-sm font-medium transition-colors">Product</Link>

              <div className="relative">
                <button
                  onClick={toggleDropdown}
                  className="flex items-center gap-2 text-green-100 text-sm hover:text-white transition-colors focus:outline-none"
                >
                  <FaUserCircle size={26} className="text-white" />
                  
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-2 z-50">
                    <Link
                      href="/veterinarian/dashboard/profile"
                      className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                      onClick={() => setShowDropdown(false)}
                    >
                      View Profile
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setShowDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
        
            isMounted ? <Link href="/login" className="text-white font-semibold">Login</Link> : <AuthUIPlaceholder />
          )}
        </div>
      </div>
    </nav>
  );
};
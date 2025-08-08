'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FaBars, FaTimes, FaUserCircle } from 'react-icons/fa';
import { useState, useEffect } from 'react';

export const VeterinarianNavbar = () => {
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
    setShowDropdown(false);
  };

  const AuthUIPlaceholder = () => (
    <div className="flex items-center space-x-6 relative animate-pulse">
      {Array(5).fill(null).map((_, i) => (
        <div key={i} className="h-4 bg-gray-600 rounded w-20"></div>
      ))}
      <div className="w-7 h-7 bg-gray-500 rounded-full"></div>
    </div>
  );

  return (
    <nav className="shadow-md bg-[#032E15] relative z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <h1 className="text-3xl text-white md:text-4xl font-extrabold">
            Veteri<span className="text-amber-500">Tech</span>
          </h1>

          {/* Hamburger Button (Mobile Only) */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="text-white focus:outline-none"
            >
              {mobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>

          {/* Desktop Nav Links */}
          {isMounted && user ? (
            <div className="hidden md:flex items-center space-x-6 relative">
              <Link href="/veterinarian/dashboard" className="text-green-200 hover:text-amber-500 text-sm font-medium transition-colors">Dashboard</Link>
              <Link href="/veterinarian/dashboard/find-work" className="text-green-200 hover:text-amber-500 text-sm font-medium transition-colors">Find Work</Link>
              <Link href="/veterinarian/dashboard/messages" className="text-green-200 hover:text-amber-500 text-sm font-medium transition-colors">Messages</Link>
              <Link href="/veterinarian/dashboard/saved-jobs" className="text-green-200 hover:text-amber-500 text-sm font-medium transition-colors">Saved Jobs</Link>
              <Link href="/veterinarian/dashboard/reports" className="text-green-200 hover:text-amber-500 text-sm font-medium transition-colors">Reports</Link>
              <Link href="/veterinarian/dashboard/product" className="text-green-200 hover:text-amber-500 text-sm font-medium transition-colors">Product</Link>

              {/* Profile Dropdown */}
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
            isMounted ? (
              <Link href="/login" className="hidden md:block text-white font-semibold">Login</Link>
            ) : (
              <div className="hidden md:block"><AuthUIPlaceholder /></div>
            )
          )}
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#032E15] px-6 py-4 space-y-3 border-t border-green-800">
          {user ? (
            <>
              <Link href="/veterinarian/dashboard" onClick={toggleMobileMenu} className="block text-green-200 hover:text-amber-500 text-sm font-medium">Dashboard</Link>
              <Link href="/veterinarian/dashboard/find-work" onClick={toggleMobileMenu} className="block text-green-200 hover:text-amber-500 text-sm font-medium">Find Work</Link>
              <Link href="/veterinarian/dashboard/messages" onClick={toggleMobileMenu} className="block text-green-200 hover:text-amber-500 text-sm font-medium">Messages</Link>
              <Link href="/veterinarian/dashboard/saved-jobs" onClick={toggleMobileMenu} className="block text-green-200 hover:text-amber-500 text-sm font-medium">Saved Jobs</Link>
              <Link href="/veterinarian/dashboard/reports" onClick={toggleMobileMenu} className="block text-green-200 hover:text-amber-500 text-sm font-medium">Reports</Link>
              <Link href="/veterinarian/dashboard/product" onClick={toggleMobileMenu} className="block text-green-200 hover:text-amber-500 text-sm font-medium">Product</Link>
              <Link href="/veterinarian/dashboard/profile" onClick={toggleMobileMenu} className="block text-green-200 hover:text-amber-500 text-sm font-medium">View Profile</Link>
              <button
                onClick={() => {
                  logout();
                  toggleMobileMenu();
                }}
                className="w-full text-left text-green-200 hover:text-red-400 text-sm font-medium"
              >
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" onClick={toggleMobileMenu} className="block text-white font-semibold">Login</Link>
          )}
        </div>
      )}
    </nav>
  );
};

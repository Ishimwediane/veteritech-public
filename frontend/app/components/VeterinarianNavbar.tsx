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

  // Effect to handle body scroll lock when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    // Cleanup function to ensure scroll is restored if component unmounts
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [mobileMenuOpen]);

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };
  
  const closeAllMenus = () => {
    setMobileMenuOpen(false);
    setShowDropdown(false);
  };
  
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
    setShowDropdown(false); // Close profile dropdown when opening mobile menu
  };

  const AuthUIPlaceholder = () => (
    <div className="flex items-center space-x-6 relative animate-pulse">
      {Array(5).fill(null).map((_, i) => (
        <div key={i} className="h-4 bg-gray-600 rounded w-20"></div>
      ))}
      <div className="w-7 h-7 bg-gray-500 rounded-full"></div>
    </div>
  );

  const navLinks = [
    { href: '/veterinarian/dashboard', label: 'Dashboard' },
    { href: '/veterinarian/dashboard/find-work', label: 'Find Work' },
    { href: '/veterinarian/dashboard/messages', label: 'Messages' },
    { href: '/veterinarian/dashboard/saved-jobs', label: 'Saved Jobs' },
    { href: '/veterinarian/dashboard/reports', label: 'Reports' },
    { href: '/veterinarian/dashboard/product', label: 'Product' },
  ];

  return (
    <>
      <nav className="shadow-md bg-[#032E15] relative z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" onClick={closeAllMenus}>
                <h1 className="text-3xl text-white md:text-4xl font-extrabold">
                    Veteri<span className="text-amber-500">Tech</span>
                </h1>
            </Link>

            {/* Hamburger Button (Mobile Only) */}
            <div className="md:hidden">
              <button
                onClick={toggleMobileMenu}
                className="text-white focus:outline-none"
                aria-label="Open mobile menu"
              >
                <FaBars size={24} />
              </button>
            </div>

            {/* Desktop Nav Links */}
            {isMounted && user ? (
              <div className="hidden md:flex items-center space-x-6 relative">
                {navLinks.map(link => (
                    <Link key={link.href} href={link.href} className="text-green-200 hover:text-amber-500 text-sm font-medium transition-colors">
                        {link.label}
                    </Link>
                ))}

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
            ) : isMounted ? (
              <Link href="/login" className="hidden md:block text-white font-semibold">
                Login
              </Link>
            ) : (
              <div className="hidden md:block">
                <AuthUIPlaceholder />
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* --- Mobile Menu (Sliding Panel & Overlay) --- */}
      <div
        className={`fixed inset-0 z-30 transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Overlay */}
        <div
          onClick={toggleMobileMenu}
          className="absolute inset-0 bg-black/60"
          aria-hidden="true"
        ></div>

        {/* Sliding Panel */}
        <div
          className={`fixed top-0 left-0 h-full w-4/5 max-w-sm bg-[#043d1a] shadow-xl p-6 transition-transform duration-300 ease-in-out z-50 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Mobile Menu Header */}
          <div className="flex items-center justify-between pb-4 border-b border-green-700/50">
            <h2 className="text-2xl text-white font-bold">
              Veteri<span className="text-amber-500">Tech</span>
            </h2>
            <button
              onClick={toggleMobileMenu}
              className="text-white hover:text-amber-500 transition-colors"
              aria-label="Close mobile menu"
            >
              <FaTimes size={26} />
            </button>
          </div>

          {/* Mobile Menu Links */}
          <div className="mt-8 flex flex-col space-y-5">
            {user ? (
              <>
                {navLinks.map(link => (
                    <Link key={link.href} href={link.href} onClick={toggleMobileMenu} className="text-lg text-green-200 hover:text-amber-500 font-medium transition-colors">
                        {link.label}
                    </Link>
                ))}
                <div className="pt-4 border-t border-green-700/50" />
                <Link href="/veterinarian/dashboard/profile" onClick={toggleMobileMenu} className="text-lg text-green-200 hover:text-amber-500 font-medium transition-colors">
                    View Profile
                </Link>
                <button
                  onClick={() => {
                    logout();
                    toggleMobileMenu();
                  }}
                  className="w-full text-left text-lg text-green-200 hover:text-red-400 font-medium transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" onClick={toggleMobileMenu} className="text-lg text-white font-semibold">
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
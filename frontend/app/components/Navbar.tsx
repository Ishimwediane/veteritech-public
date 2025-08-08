'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { VeterinarianNavLinks } from './navlinks/VeterinarianNavLinks';

interface NavbarProps {
  userName: string;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ userName, onLogout }) => {
  const pathname = usePathname();

  return (
    <nav className="w-full h-16 bg-green-900 flex items-center justify-between px-6 fixed top-0 left-0 shadow-md z-50">
      <div className="text-white text-2xl font-bold select-none cursor-default">VeteriTech</div>
      <div className="flex gap-4">
        <VeterinarianNavLinks activePath={pathname} />
      </div>
      <div className="flex items-center gap-4 text-white">
        <span className="font-medium">{userName}</span>
        <button
          onClick={onLogout}
          className="bg-red-600 hover:bg-red-700 transition-colors px-4 py-1 rounded-md text-sm font-semibold"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;

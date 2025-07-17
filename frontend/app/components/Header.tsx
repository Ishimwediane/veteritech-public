'use client';

import Link from "next/link";
import React from "react";
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCartIcon } from '@heroicons/react/24/solid';

import { GuestNavLinks } from './navlinks/GuestNavLinks';
import { UserNavLinks } from './navlinks/UserNavLinks';
import { FarmerNavLinks } from './navlinks/FarmerNavLinks';
import { VeterinarianNavLinks } from "./navlinks/VeterinarianNavLinks";
import { usePathname } from 'next/navigation';


const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { cartCount } = useCart();
  const pathname = usePathname();

const renderNavLinks = () => {
  if (!isAuthenticated) {
    return <GuestNavLinks />;
  }

  switch (user?.role) {
    case 'farmer':
      return <FarmerNavLinks />;
    case 'user':
      return <UserNavLinks />;
    case 'veterinarian':
      return <VeterinarianNavLinks activePath={pathname} />;
    default:
      return <GuestNavLinks />;
  }
};


  return (
    <header className="flex items-center justify-between bg-green-950 text-white p-4 text-xl sticky top-0 z-50 shadow-lg">
      <div>
        <Link href="/" className="text-2xl font-bold">Veteri-Tech</Link>
      </div>
      <nav>
        <ul className="flex items-center gap-6 text-sm">
          {renderNavLinks()}

          <div className="flex items-center gap-5 ml-6 pl-6 border-l border-green-800">
            <Link
              href="/cart"
              className="relative p-2 rounded-full hover:bg-green-800 transition-colors"
            >
              <ShoppingCartIcon className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-red-600 text-white text-xs font-bold rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <li className="font-medium">
                  <span>Hi, {user?.name?.split(' ')[0]}!</span>
                </li>
                <li>
                  <button
                    onClick={logout}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-700"
                  >
                    Logout
                  </button>
                </li>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <li>
                  <Link href="/login">
                    <button className="bg-amber-500 text-white px-6 py-2 rounded-xl text-lg font-bold hover:bg-black">
                      Login
                    </button>
                  </Link>
                </li>
                <li>
                  <Link href="/signup">
                    <button className="bg-amber-500 text-white px-6 py-2 rounded-xl text-lg font-bold hover:bg-black">
                      SignUp
                    </button>
                  </Link>
                </li>
              </div>
            )}
          </div>
        </ul>
      </nav>
    </header>
  );
};

export default Header;

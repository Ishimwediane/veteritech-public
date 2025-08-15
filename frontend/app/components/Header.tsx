"use client";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  ShoppingCartIcon,
  Bars3Icon,
  XMarkIcon,
} from "@heroicons/react/24/solid";
import { motion, AnimatePresence } from "framer-motion";
import { GuestNavLinks } from "./navlinks/GuestNavLinks";
import { UserNavLinks } from "./navlinks/UserNavLinks";
import { FarmerNavLinks } from "./navlinks/FarmerNavLinks";
import { VeterinarianNavLinks } from "./navlinks/VeterinarianNavLinks";
import { usePathname } from "next/navigation";

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { cartCount } = useCart();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const renderNavLinks = () => {
    if (!isAuthenticated) {
      return <GuestNavLinks />;
    }

    switch (user?.role) {
      case "farmer":
        return <FarmerNavLinks />;
      case "user":
        return <UserNavLinks />;
      case "veterinarian":
        return <VeterinarianNavLinks activePath={pathname} />;
      default:
        return <GuestNavLinks />;
    }
  };

  return (
    <>
      <header className="bg-green-950 text-white p-4 sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto flex items-center justify-between">
          {/* Logo */}
          <div>
            <Link href="/" className="text-2xl font-bold">
              Veteri<span className="text-amber-500">Tech</span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            <ul className="flex items-center gap-6">{renderNavLinks()}</ul>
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
                  <span className="font-medium">
                    Hi, {user?.name?.split(" ")[0]}!
                  </span>
                  <button
                    onClick={logout}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-700"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <Link href="/login">
                    <button className="bg-amber-500 text-white px-6 py-2 rounded-xl text-lg font-bold hover:bg-amber-700">
                      Login
                    </button>
                  </Link>
                  <Link href="/signup">
                    <button className="bg-amber-500 text-white px-6 py-2 rounded-xl text-lg font-bold hover:bg-amber-700">
                      SignUp
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </nav>

          <div className="md:hidden flex items-center">
            <Link
              href="/cart"
              className="relative p-2 rounded-full hover:bg-green-800 transition-colors mr-2"
            >
              <ShoppingCartIcon className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-red-600 text-white text-xs font-bold rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>
            <button onClick={() => setIsMenuOpen(true)}>
              <Bars3Icon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 md:hidden" // Added md:hidden here
            />

            <motion.nav
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
              className="fixed top-0 left-0 h-full w-4/5 max-w-sm bg-green-950 text-white p-6 z-50 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between pb-6 border-b border-green-800">
                <Link
                  href="/"
                  className="text-2xl font-bold"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Veteri-Tech
                </Link>
                <button onClick={() => setIsMenuOpen(false)}>
                  <XMarkIcon className="h-7 w-7" />
                </button>
              </div>

              <ul
                className="flex flex-col gap-5 py-8 text-lg flex-grow"
                onClick={() => setIsMenuOpen(false)}
              >
                {renderNavLinks()}
              </ul>

              <div className="flex flex-col gap-4 pt-6 border-t border-green-800">
                {isAuthenticated ? (
                  <div className="flex flex-col items-center gap-4">
                    <span className="font-medium">
                      Hi, {user?.name?.split(" ")[0]}!
                    </span>
                    <button
                      onClick={() => {
                        logout();
                        setIsMenuOpen(false);
                      }}
                      className="bg-red-600 text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-red-700 w-full"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 w-full">
                    <Link href="/login" className="w-full">
                      <button
                        className="bg-amber-500 text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-amber-700 w-full"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Login
                      </button>
                    </Link>
                    <Link href="/signup" className="w-full">
                      <button
                        className="bg-amber-500 text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-amber-700 w-full"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        SignUp
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;

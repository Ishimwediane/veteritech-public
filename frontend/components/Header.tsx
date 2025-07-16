'use client';
import Link from 'next/link';
import { Menu } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-[#2d2f16] text-white shadow">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo / Title */}
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-wide text-white">
          Veteri<span className="text-amber-400">Tech</span>
        </h1>

        {/* Navigation Links */}
        <nav className="hidden md:flex space-x-6 items-center">
          <Link href="/" className="hover:text-amber-400 transition-colors duration-300">Home</Link>
          <Link href="/about" className="hover:text-amber-400 transition-colors duration-300">About</Link>
          <Link href="/product" className="hover:text-amber-400 transition-colors duration-300">Products</Link>
          <Link href="/blogs" className="hover:text-amber-400 transition-colors duration-300">Blog</Link>
          <Link href="/contact" className="hover:text-amber-400 transition-colors duration-300">Contact</Link>
           <Link href="../farmer/dashboard" className="hover:text-amber-400 transition-colors duration-300">Farmer</Link>

          {/* Auth Buttons */}
          <div className="ml-8 flex gap-4">
            <Link href="/signup">
              <button className="px-4 py-2 border border-amber-400 text-amber-400 rounded-full hover:bg-amber-400 hover:text-[#2d2f16] transition">
                Sign Up
              </button>
            </Link>
            <Link href="/login">
              <button className="px-4 py-2 bg-amber-400 text-[#2d2f16] rounded-full hover:bg-white hover:text-[#2d2f16] transition">
                Login
              </button>
            </Link>
          </div>
        </nav>

        {/* Mobile Menu Icon */}
        <div className="md:hidden">
          <Menu className="text-white" />
        </div>
      </div>
    </header>
  );
}

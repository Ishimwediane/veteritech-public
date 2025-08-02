'use client';
import { useState, useRef, useEffect, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, Search } from 'lucide-react';
import { ShoppingCartIcon } from '@heroicons/react/24/solid';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { isAuthenticated, user, logout } = useAuth();
  const { cartCount } = useCart();

  const [type, setType] = useState<'products' | 'vets' | 'jobs'>('products');
  const [q, setQ] = useState('');
  const router = useRouter();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/${type}/search?q=${encodeURIComponent(q.trim())}`);
    setQ('');
  };

  return (
    <header className="bg-green-950 text-white shadow w-full z-[9999] relative">
      <div className="w-full px-4 py-4 flex items-center justify-between relative z-[10000] whitespace-nowrap overflow-hidden">
        {/* Logo */}
        <h1 className="-ml-2 mr-10 text-3xl md:text-4xl font-extrabold">
          Veteri<span className="text-amber-400">Tech</span>
        </h1>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-x-6 flex-nowrap min-w-0">
          {/* Replaced Dropdown with Direct Link */}
          <Link href="/farmer/postjob" className="hover:text-amber-400 transition-colors">
            Post Job
          </Link>

          {/* Static Links */}
          <Link href="/farmer/products" className="hover:text-amber-400 transition-colors">Products</Link>
          <Link href="/farmer/allVet" className="hover:text-amber-400 transition-colors">Vets</Link>
          <Link href="/blogs" className="hover:text-amber-400 transition-colors">Reports</Link>
          <Link href="/farmer/messages" className="hover:text-amber-400 transition-colors">chats</Link>
          <Link href="/farmer/livestock" className="hover:text-amber-400 transition-colors">My farming</Link>

        
          {/* Cart & Auth */}
          <div className="flex items-center gap-4 ml-4 pl-4 border-l border-green-800 min-w-0">
            <Link href="/farmer/cartt" className="relative p-2 rounded-full hover:bg-green-800 transition-colors">
              <ShoppingCartIcon className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-red-600 text-white text-xs font-bold rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-amber-400 font-semibold">
                  Hi, {user?.name?.split(' ')[0]}!
                </span>
                <button
                  onClick={logout}
                  className="px-4 py-2 border border-red-500 text-red-500 rounded-full hover:bg-red-500 hover:text-white transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <Link href="/login">
                  <button className="px-4 py-2 border border-amber-400 text-amber-400 rounded-full hover:bg-amber-400 hover:text-[#2d2f16] transition">
                    Login
                  </button>
                </Link>
                <Link href="/signup">
                  <button className="px-4 py-2 border border-amber-400 text-amber-400 rounded-full hover:bg-amber-400 hover:text-[#2d2f16] transition">
                    Sign Up
                  </button>
                </Link>
              </div>
            )}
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

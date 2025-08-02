'use client';
import { useState, useEffect, useRef, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu } from 'lucide-react';
import { ShoppingCartIcon } from '@heroicons/react/24/solid';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { FaUserCircle } from 'react-icons/fa';

export default function Header() {
  const { isAuthenticated, user, logout } = useAuth();
  const { cartCount } = useCart();

  const [type, setType] = useState<'products' | 'vets' | 'jobs'>('products');
  const [q, setQ] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // ✅ Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/${type}/search?q=${encodeURIComponent(q.trim())}`);
    setQ('');
  };

  return (
    <header className="bg-green-950 text-white shadow w-full relative z-[100000]">
      <div className="w-full px-4 py-4 flex items-center justify-between relative z-[10000]">
        {/* Logo */}
        <h1 className="-ml-2 mr-10 text-3xl md:text-4xl font-extrabold">
          Veteri<span className="text-amber-400">Tech</span>
        </h1>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-x-6">
          <Link href="/farmer/postjob" className="hover:text-amber-400">Post Job</Link>
          <Link href="/farmer/products" className="hover:text-amber-400">Products</Link>
          <Link href="/farmer/allVet" className="hover:text-amber-400">Vets</Link>
          {/* <Link href="/blogs" className="hover:text-amber-400">Reports</Link> */}
          <Link href="/farmer/messages" className="hover:text-amber-400">Chats</Link>
          <Link href="/farmer/livestock" className="hover:text-amber-400">My Farming</Link>

          {/* Cart & Auth */}
          <div className="flex items-center gap-4 ml-4 pl-4 border-l border-green-800">
            

            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(prev => !prev)}
                  className="flex items-center gap-2 text-amber-400 hover:text-white transition"
                >
                  <FaUserCircle size={28} className="text-white" />
                  <span className="hidden sm:inline text-sm font-semibold">Hi, {user?.name?.split(' ')[0]}!</span>
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-2 z-[99999]">
                    <Link
                      href="/farmer/profile"
                      className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                      onClick={() => setShowDropdown(false)}
                    >
                      View Profile
                    </Link>
                    <Link href="/farmer/cartt" className="block px-4 py-2 text-gray-800 hover:bg-gray-100">
              My Cart
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
                    <button
                      onClick={() => { logout(); setShowDropdown(false); }}
                      className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex gap-3">
                <Link href="/login">
                  <button className="px-4 py-2 border border-amber-400 text-amber-400 rounded-full hover:bg-amber-400 hover:text-[#2d2f16]">Login</button>
                </Link>
                <Link href="/signup">
                  <button className="px-4 py-2 border border-amber-400 text-amber-400 rounded-full hover:bg-amber-400 hover:text-[#2d2f16]">Sign Up</button>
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

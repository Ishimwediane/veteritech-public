'use client';
import { useState, useRef, useEffect, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, Search } from 'lucide-react';

export default function Header() {
  /* ▼ dropdown */
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) =>
      !wrapper.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, []);

  /* 🔍 search */
  const [type, setType] = useState<'products' | 'vets' | 'jobs'>('products');
  const [q, setQ] = useState('');
  const router = useRouter();
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/search?type=${type}&q=${encodeURIComponent(q.trim())}`);
    setQ('');
  };

  return (
    <header className="bg-[#2d2f16] text-white shadow">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* logo with right gap */}
        <h1 className="mr-20 text-3xl md:text-4xl font-extrabold">
          Veteri<span className="text-amber-400">Tech</span>
        </h1>

        {/* desktop nav */}
        <nav className="hidden md:flex space-x-6 items-center">
          {/* Find‑Vet dropdown */}
          <div
            ref={wrapper}
            className="relative"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
          >
            <button
              onClick={() => setOpen(!open)}
              className="hover:text-amber-400 flex items-center gap-1 transition-colors"
            >
              Find Vet
              <svg className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            <div
              className={`absolute left-0 top-full w-64 bg-white text-[#2d2f16] rounded-lg shadow-lg border transition-all duration-200
              ${open ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}
            >
              {/* fully linked submenu items */}
              <Link href="/farmer/postjob"  className="block px-4 py-3 hover:bg-amber-50 hover:text-amber-700">
                <p className="font-medium">Post a Job & Hire a Pro</p>
                <p className="text-sm text-gray-600">Tell us what you need—qualified vets will reach out.</p>
              </Link>

              <Link href="/jobs/saved" className="block px-4 py-3 hover:bg-amber-50 hover:text-amber-700">
                <p className="font-medium">Saved Jobs</p>
                <p className="text-sm text-gray-600">Quickly revisit jobs you liked.</p>
              </Link>

              <div className="border-t" />

              <Link href="/vets" className="block px-4 py-3 hover:bg-amber-50 hover:text-amber-700">
                <p className="font-medium">All Vets</p>
                <p className="text-sm text-gray-600">Browse every vetted professional on our platform.</p>
              </Link>

              <Link href="/vets/saved" className="block px-4 py-3 hover:bg-amber-50 hover:text-amber-700">
                <p className="font-medium">Vets You Saved</p>
                <p className="text-sm text-gray-600">Your favorite experts, all in one place.</p>
              </Link>
            </div>
          </div>

          {/* static links */}
          <Link href="/product" className="hover:text-amber-400 transition-colors">Products</Link>
          <Link href="/blogs"   className="hover:text-amber-400 transition-colors">Reports</Link>
          <Link href="/contact" className="hover:text-amber-400 transition-colors">Messages</Link>
          <Link href="/farmer"  className="hover:text-amber-400 transition-colors">My farming</Link>

          {/* search */}
          <form onSubmit={onSubmit} className="flex items-center">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className="h-9 bg-[#2d2f16] text-amber-400 font-medium px-2 rounded-l-md border border-amber-400
                         hover:bg-amber-400 hover:text-[#2d2f16] focus:outline-none"
            >
              <option value="products">Products</option>
              <option value="vets">Vets</option>
              <option value="jobs">Jobs</option>
            </select>

            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search…"
              className="h-9 w-40 md:w-52 lg:w-64 pr-14 pl-2 border-t border-b border-amber-400 rounded-none
                         text-white placeholder-gray-400 bg-[#2d2f16] focus:outline-none"
            />

            <button
              type="submit"
              className="h-9 w-12 flex justify-center items-center bg-amber-400 text-[#2d2f16] rounded-r-md border border-amber-400 hover:bg-white transition-colors"
            >
              <Search size={18}/>
            </button>
          </form>

          {/* auth */}
          <div className="ml-4 flex gap-3">
            <Link href="/signup">
              <button className="px-4 py-2 border border-amber-400 text-amber-400 rounded-full hover:bg-amber-400 hover:text-[#2d2f16] transition">
                Sign Up
              </button>
            </Link>
            <Link href="/login">
              <button className="px-4 py-2 bg-amber-400 text-[#2d2f16] rounded-full hover:bg-white transition">
                Login
              </button>
            </Link>
          </div>
        </nav>

        {/* mobile icon */}
        <div className="md:hidden">
          <Menu className="text-white" />
        </div>
      </div>
    </header>
  );
}

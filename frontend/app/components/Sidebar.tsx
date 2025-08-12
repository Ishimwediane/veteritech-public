'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  BarChart,
  Settings,
  Menu,
  LogOut,
  PackageCheck,
  FileText,
  Stethoscope,
  X,
  UserCircle // Added for profile link
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';

const menuItems = [
  { icon: <LayoutDashboard />, label: 'Dashboard', href: '/adminDashboard/admin' },
  { icon: <Users />, label: 'Users', href: '/adminDashboard/users' },
  { icon: <Stethoscope />, label: 'Veterinarians', href: '/adminDashboard/veterinarians' },
  { icon: <BarChart />, label: 'Reports', href: '/adminDashboard/reports' },
  { icon: <PackageCheck />, label: 'Products', href: '/adminDashboard/products' },
  { icon: <FileText />, label: 'Jobs', href: '/adminDashboard/jobs' },
];

const bottomMenuItems = [
    { icon: <UserCircle />, label: 'Profile', href: '/adminDashboard/profile' },
];

export default function Sidebar() {
  const [expanded, setExpanded] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  const isActive = (href: string) => pathname === href;

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="bg-[#2d2f16] text-white p-2 rounded-md shadow-lg"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`flex flex-col justify-between h-screen text-white transition-all duration-300 shadow-lg ${
          expanded ? 'w-64' : 'w-20'
        } ${
          mobileMenuOpen 
            ? 'fixed left-0 top-0 z-50 transform translate-x-0' 
            : 'fixed -translate-x-full lg:static lg:translate-x-0'
        }`}
        style={{ backgroundColor: '#2d2f16' }}
      >
        <div>
          {/* Header */}
          <div className="flex items-center justify-between p-4 h-16">
            <h1 className={`text-xl font-bold transition-opacity duration-200 ${!expanded && 'opacity-0'}`}>
              Afrinota
            </h1>
            <button
              onClick={() => setExpanded(prev => !prev)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 hidden lg:block"
            >
              <Menu size={20} />
            </button>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 lg:hidden"
            >
              <X size={20} />
            </button>
          </div>
          <div className="border-t border-white/10 mx-4" />

          {/* Menu Items */}
          <nav className="flex-1 px-3 mt-4 space-y-2">
            {menuItems.map((item) => (
              <Link key={item.label} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                <div className={`flex items-center gap-4 p-3 rounded-md cursor-pointer transition-colors ${
                    isActive(item.href) ? 'bg-white/20' : 'hover:bg-white/10'
                }`}>
                  {item.icon}
                  <span className={`transition-opacity duration-200 ${!expanded && 'hidden'}`}>{item.label}</span>
                </div>
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="p-3 border-t border-white/10">
            {bottomMenuItems.map((item) => (
                <Link key={item.label} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                    <div className={`flex items-center gap-4 p-3 rounded-md cursor-pointer transition-colors ${
                        isActive(item.href) ? 'bg-white/20' : 'hover:bg-white/10'
                    }`}>
                    {item.icon}
                    <span className={`transition-opacity duration-200 ${!expanded && 'hidden'}`}>{item.label}</span>
                    </div>
                </Link>
            ))}
            <div
                className="flex items-center gap-4 p-3 rounded-md cursor-pointer hover:bg-white/10"
                onClick={handleLogout}
            >
                <LogOut />
                <span className={`transition-opacity duration-200 ${!expanded && 'hidden'}`}>Logout</span>
            </div>
        </div>
      </aside>
    </>
  );
}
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
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';

const menuItems = [
  { icon: <LayoutDashboard />, label: 'Dashboard', href: '../../adminDashboard/admin' },
  { icon: <Users />, label: 'Users', href: '../../adminDashboard/users' },
  { icon: <Stethoscope />, label: 'Veterinarians', href: '../../adminDashboard/veterinarians' },
  { icon: <BarChart />, label: 'Reports', href: '../../adminDashboard/reports' },
  { icon: <PackageCheck />, label: 'products', href: '../../adminDashboard/products' },
  { icon: <FileText />, label: 'Jobs', href: '../../adminDashboard/jobs' },
];

export default function Sidebar() {
  const [expanded, setExpanded] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  // Only hide header/footer for admin dashboard route
  const isAdminDashboard = pathname.startsWith('/adminDashboard');

  return (
    <div
      className={`h-screen text-white transition-all duration-300 ${
        expanded ? 'w-64' : 'w-20'
      } flex flex-col justify-between shadow-lg`}
      style={{ backgroundColor: '#2d2f16' }} // Military green
    >
      {/* Top Section */}
      <div>
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <h1 className={`text-xl font-bold transition-all ${!expanded && 'hidden'}`}>
            Afrinnota
          </h1>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-white cursor-pointer"
          >
            <Menu />
          </button>
        </div>

        {/* Ultra-thin Divider */}
        <div
          className="mx-4"
          style={{
            borderTop: '0.2px solid rgba(255, 255, 255, 0.15)',
            marginTop: '2px',
          }}
        />

        {/* Menu Items */}
        <div className="flex flex-col gap-2 mt-6">
          {menuItems.map((item, i) => (
            <Link key={i} href={item.href}>
              <div className="flex items-center gap-4 px-4 py-3 hover:bg-[#3e4023] cursor-pointer rounded-md">
                {item.icon}
                {expanded && (
                  <span className="text-sm font-medium">{item.label}</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Logout */}
      <div className="p-4 border-t border-white border-opacity-10">
        <div
          className="flex items-center gap-4 px-2 py-3 hover:bg-[#3e4023] cursor-pointer rounded-md"
          onClick={() => {
            localStorage.removeItem('authToken');
            router.push('/login');
          }}
        >
          <LogOut />
          {expanded && <span className="text-sm font-medium">Logout</span>}
        </div>
      </div>
    </div>
  );
}

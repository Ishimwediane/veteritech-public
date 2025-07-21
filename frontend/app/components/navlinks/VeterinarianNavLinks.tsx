'use client';

import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { FaUserCircle } from 'react-icons/fa';

interface NavLinksProps {
  activePath: string;
}

export const VeterinarianNavLinks: React.FC<NavLinksProps> = ({ activePath }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    // 👇 Check if vet profile is completed (dummy check for now)
    const profileCompleted = localStorage.getItem('vetProfileCompleted');
    if (!profileCompleted) {
      setIsProfileOpen(true); // Force modal
    }
  }, []);

  const links = [
    { href: '/veterinarian/dashboard/find-work', label: 'Find Work' },
    { href:'/veterinarian/dashboard/messages', label: 'messages'}, 
    { href: '/veterinarian/dashboard/saved-jobs', label: 'Saved Jobs' },
    { href: '/product', label: 'Products' },
    { href: '/veterinarian/dashboard/reports', label: 'Reports' },
<<<<<<< HEAD
    // { href: '/veterinarian/dashboard/notifications', label: 'Notifications' },
    // { href: '/veterinarian/dashboard/calendar', label: 'Calendar' },
=======
    { href: '/veterinarian/dashboard/notifications', label: 'Notifications' },
    { href: '/veterinarian/dashboard/calendar', label: 'Calendar' },
>>>>>>> edc28e28973bae06e76746fdde2b2c9f3619fc58
  ];

  return (
    <>
      <div className="flex items-center gap-4">
        {links.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className={`${
              activePath.startsWith(link.href)
                ? 'text-green-300 font-bold'
                : 'text-white'
            } hover:text-green-200 px-3 py-2 rounded-md text-sm font-medium`}
          >
            {link.label}
          </Link>
        ))}

        {/* Profile Icon */}
        <button
          onClick={() => setIsProfileOpen(true)}
          className="text-white hover:text-green-200 text-2xl ml-4"
          title="Profile"
        >
          <FaUserCircle />
        </button>
      </div>

     
    </>
  );
};

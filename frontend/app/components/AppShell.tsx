"use client";
import { ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';
import { usePathname } from 'next/navigation';

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // Hide header/footer for all dashboard routes
  const isDashboard =
    pathname.startsWith('/farmer') ||
    pathname.startsWith('/veterinarian') ||
    pathname.startsWith('/adminDashboard/admin');

  return (
    <>
      {!isDashboard && <Header />}
      <main>{children}</main>
      {!isDashboard && <Footer />}
    </>
  );
} 
import type { ReactNode } from 'react';
import { VeterinarianNavbar } from '../components/VeterinarianNavbar';
import Footer from '../components/Footer';

export default function VeterinarianLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <VeterinarianNavbar />
      <main className="flex-1 px-6 py-8 bg-gray-50">{children}</main>
      <Footer />
    </div>
  );
} 
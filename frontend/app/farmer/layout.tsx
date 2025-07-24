import type { ReactNode } from 'react';
import FarmerNavbar from './navbar';
import FarmerFooter from './footer';
import { Toaster } from 'react-hot-toast';

export default function FarmerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <FarmerNavbar />

      {/* Main content */}
      <main className="flex-1 px-6 py-8 bg-gray-50">{children}</main>
       <Toaster position="top-right" reverseOrder={false} />

      <FarmerFooter />
    </div>
  );
}

import { Toaster } from 'react-hot-toast';
<<<<<<< HEAD
=======
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Dashboard - VeteriTech',
  description: 'Admin dashboard for VeteriTech platform',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
};

>>>>>>> main
// Custom layout for adminDashboard to prevent header/footer from AppShell
export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Toaster position="top-right" />
      {children}
    </>
  );
} 
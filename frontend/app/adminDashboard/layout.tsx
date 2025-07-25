import { Toaster } from 'react-hot-toast';
// Custom layout for adminDashboard to prevent header/footer from AppShell
export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Toaster position="top-right" />
      {children}
    </>
  );
} 
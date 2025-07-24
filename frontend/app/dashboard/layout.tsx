import { UserNavbar } from '../components/UserNavbar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section>
      <UserNavbar />
      <main className="p-8">{children}</main>
    </section>
  );
}
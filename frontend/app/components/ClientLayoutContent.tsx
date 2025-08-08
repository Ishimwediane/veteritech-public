"use client";
import { ReactNode } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { usePathname } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { ProductProvider } from "../context/ProductContext";

export default function ClientLayoutContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();

  // Check if admin and on admin dashboard
  const isAdminDashboard = user?.role === "admin" && pathname.startsWith("/adminDashboard");

  return (
    <ProductProvider>
      {!isAdminDashboard && <Header />}
      <main>{children}</main>
      {!isAdminDashboard && <Footer />}
    </ProductProvider>
  );
} 
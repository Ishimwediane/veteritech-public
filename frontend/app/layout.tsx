import { ReactNode } from 'react';
import { AuthProvider } from './context/AuthContext'; 
import { CartProvider } from './context/CartContext';
import { ProductProvider } from './context/ProductContext';
import './globals.css';
import { Inter } from 'next/font/google'; 
import AppShell from './components/AppShell';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Veter-Tech',
  description: 'Your one-stop solution for veterinary needs.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <CartProvider>
          <AuthProvider>
            <ProductProvider>
              <AppShell>{children}</AppShell>
            </ProductProvider>
          </AuthProvider>
        </CartProvider>
      </body>
    </html>
  );
}
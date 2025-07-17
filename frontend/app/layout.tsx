import { ReactNode } from 'react';
import Header from './components/Header'; 
import Footer from './components/Footer'; 
import { AuthProvider } from './context/AuthContext'; 
import { CartProvider } from './context/CartContext';
import { ProductProvider } from './context/ProductContext';
import './globals.css';
import { Inter } from 'next/font/google'; 

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Veter-Tech',
  description: 'Your one-stop solution for veterinary needs.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
       
        {/* ✅ CartProvider MUST be the outer provider */}
        <CartProvider>
          {/* ✅ AuthProvider goes inside, so it can access the cart context */}
          <AuthProvider>
            <ProductProvider>
              <Header />
              <main>{children}</main> 
              <Footer />
            </ProductProvider>
          </AuthProvider>
        </CartProvider>
        
      </body>
    </html>
  );
}
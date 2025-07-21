import Link from 'next/link';
import React from 'react';

export const FarmerNavLinks = () => {
  return (
    <>
      <Link href="/farmer/dashboard" className="text-white hover:text-white transition-colors duration-200 font-medium">
        Farmer Dashboard
      </Link>
      <Link href="/farmer/my-livestock" className="text-white hover:text-white transition-colors duration-200 font-medium">
        My Livestock
      </Link>
      <Link href="/farmer/market" className="text-white hover:text-white transition-colors duration-200 font-medium">
        Market
      </Link>
    </>
  );
};
import Link from 'next/link';
import React from 'react';

export const UserNavLinks = () => {
  return (
    <>
      {/* <Link href="/dashboard" className="text-gray-700 hover:text-green-700 px-3 py-2 rounded-md text-sm font-medium">Dashboard</Link> */
      
      <Link href="/product" className="text-white hover:text-green-700 px-3 py-2 rounded-md text-sm font-medium">Product</Link>}
      {/* <Link href="/cart" className="text-white hover:text-green-700 px-3 py-2 rounded-md text-sm font-medium">My Cart</Link> */}
    </>
  );
};
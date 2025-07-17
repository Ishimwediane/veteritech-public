import Link from 'next/link';
import React from 'react';

export const GuestNavLinks = () => {
  return (
    <>
      <Link href="/" className="text-white hover:text-amber-400 transition-colors duration-200 font-medium">
        Home
      </Link>
      <Link href="/about" className="text-white hover:text-amber-400 transition-colors duration-200 font-medium">
        About
      </Link>
      <a href="/product" className="text-white hover:text-amber-400 transition-colors duration-200 font-medium">
        Product
      </a>
      <a href="/#job" className="text-white hover:text-amber-400 transition-colors duration-200 font-medium">
        Job
      </a>
      <a href="/#contact" className="text-white hover:text-amber-400 transition-colors duration-200 font-medium">
        Contact
      </a>
      <a href="/#blog" className="text-white hover:text-amber-400 transition-colors duration-200 font-medium">
        Blog
      </a>
    </>
  );
};
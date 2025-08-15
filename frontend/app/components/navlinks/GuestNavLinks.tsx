import Link from "next/link";
import React from "react";

export const GuestNavLinks = () => {
  return (
    <>
      <Link
        href="/"
        className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
      >
        Home
      </Link>
      <Link
        href="/about"
        className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
      >
        About
      </Link>
      <a
        href="/product"
        className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
      >
        Product
      </a>
      <Link
        href="/contact"
        className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
      >
        Contact
      </Link>
      <Link
        href="/vets"
        className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
      >
        Find Vets
      </Link>
    </>
  );
};

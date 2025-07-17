import Link from "next/link";
import React from "react";

const Header = () => {
  return (
    <div className="flex gap-90  bg-green-950 text-white p-4 text-xl ">
      <div className=" justify-between mt-2">
        <h1 className="text-sm">Veteri-Tech</h1>
      </div>
      <div>
        <ul className="flex items-center gap-10 text-sm">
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
          <Link
            href="/product"
            className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
          >
            Product
          </Link>

          <Link
            href="/job"
            className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
          >
            Job
          </Link>
          <Link
            href="/contact"
            className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
          >
            Contact
          </Link>
          <Link
            href="/blog"
            className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
          >
            Blog
          </Link>

          <Link href="/login">
            <button className="px-8 py-3 bg-amber-500 text-white font-bold rounded-full hover:bg-black transition-colors">
              Login
            </button>
          </Link>
          <Link href="/signup">
            <button className="px-8 py-3 bg-amber-500 text-white font-bold rounded-full hover:bg-black transition-colors">
              SignUp
            </button>
          </Link>
        </ul>
      </div>
    </div>
  );
};

export default Header;

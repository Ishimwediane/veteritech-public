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
          <li>
            <a
              href="#product"
              className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
            >
              Product
            </a>
          </li>

          <li>
            <a
              href="#job"
              className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
            >
              Job
            </a>
          </li>
          <li>
            <a
              href="#contact"
              className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
            >
              Contact
            </a>
          </li>
          <li>
            <a
              href="#blog"
              className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
            >
              Blog
            </a>
          </li>

          <li>
            <button
              className="bg-amber-500 text-white border border-transparent px-6 py-2
             rounded-xl text-lg font-bold hover:bg-black hover:border-white cursor-pointer 
             transition-colors duration-300"
            >
              Login
            </button>
          </li>
          <li>
            <button
              className="bg-amber-500 text-white border border-transparent px-6 py-2 
            rounded-xl text-lg font-bold hover:bg-black cursor-pointer transition-colors duration-300"
            >
              SignUp
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Header;

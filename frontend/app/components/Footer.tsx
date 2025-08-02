"use client";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import {
  FaFacebookF,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaYoutube,
  FaWhatsapp,
} from "react-icons/fa";

const Footer = () => {
  // This state will be false on the server and true on the client after mounting.
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // This code runs only in the browser, after the component has mounted.
    setIsMounted(true);
  }, []); // The empty array ensures this effect runs only once.

  return (
    <footer className="bg-green-950 text-white">
      <div className="container mx-auto px-6 py-16">
        {/* All of this content is static and safe */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="flex flex-col">
            <h3 className="text-2xl font-bold text-white mb-4">Veteri-Tech</h3>
            <div className="flex space-x-4">
              <a
                href="#"
                aria-label="Facebook"
                className="text-amber-500 hover:text-amber-500 transition-colors duration-300"
              >
                <FaFacebookF size={30} />
              </a>
              <a
                href="#"
                aria-label="whatstapp"
                className="text-amber-500 hover:text-amber-500 transition-colors duration-300"
              >
                <FaWhatsapp size={30} />
              </a>
              <a
                href="#"
                aria-label="youtube"
                className="text-amber-500 hover:text-amber-500 transition-colors duration-300"
              >
                <FaYoutube size={30} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white mb-5">
              Quick Links
            </h4>
            {/* The <li> tags are correct and must be kept */}
            <ul className="flex flex-col space-y-3">
              <li>
                <Link
                  href="/"
                  className="hover:text-amber-500 hover:underline underline-offset-4 transition-colors duration-300"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-amber-500 hover:underline underline-offset-4 transition-colors duration-300"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/product"
                  className="hover:text-amber-500 hover:underline underline-offset-4 transition-colors duration-200 font-medium"
                >
                  Product
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white mb-5">
              Our Service
            </h4>
            <ul className="space-y-3">
              <li>Veterinary Service</li>
              <li>Quality Product</li>
              <li>Buy Products Online</li>
              <li>Find a Veterinarian</li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white mb-5">
              Get In Touch
            </h4>
            <ul className="space-y-4">
              <li className="flex items-center">
                <FaPhoneAlt className="text-white mr-3" />
                <span>+250-7833-50275</span>
              </li>
              <li className="flex items-center">
                <FaEnvelope className="text-white mr-3" />
                <span>niyonagizerachel10@gmail.com</span>
              </li>
              <li className="flex items-start">
                <FaMapMarkerAlt className="text-white mr-3 mt-1" />
                <span>
                  kk 27
                  <br />
                  Kigali,Rwanda
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800 py-3 bg-amber-400">
        <p className="text-center text-sm text-black h-5">
          {" "}
          {/* Added h-5 to prevent layout shift */}
          {/*
            This is the key fix:
            - On the server, isMounted is false, so we render nothing.
            - On the client's first render, isMounted is still false, so it renders nothing. The HTML matches!
            - After hydration, useEffect runs, sets isMounted to true, and the content appears.
          */}
          {isMounted &&
            `© ${new Date().getFullYear()} Veteri-Tech. All Rights Reserved.`}
        </p>
      </div>
    </footer>
  );
};

export default Footer;

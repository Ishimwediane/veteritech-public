// components/Footer.tsx

import Link from "next/link";
import React from "react";
import {
  FaFacebookF,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaYoutube,
  FaWhatsapp,
} from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-green-950 text-white">
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="flex flex-col">
            <h3 className="text-2xl font-bold text-white mb-4">Veteri-Tech</h3>

            <div className="flex space-x-4">
              <a
                href="#"
                aria-label="Facebook"
                className="text-blue-700 hover:text-amber-500 transition-colors duration-300"
              >
                <FaFacebookF size={30} />
              </a>
              <a
                href="#"
                aria-label="whatstapp"
                className="text-green-500 hover:text-amber-500 transition-colors duration-300"
              >
                <FaWhatsapp size={30} />
              </a>
              <a
                href="#"
                aria-label="youtube"
                className="text-red-500 hover:text-amber-500 transition-colors duration-300"
              >
                <FaYoutube size={30} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white mb-5">
              Quick Links
            </h4>
            <ul className="space-y-3">
              <Link
                href="/about"
                className="hover:text-white hover:underline underline-offset-4 transition-colors duration-300"
              >
                About Us
              </Link>

              <li>
                <a
                  href="#"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors duration-300"
                >
                  Blog
                </a>
              </li>
              
              <Link
                href="/product"
                className="text-white hover:text-amber-400 transition-colors duration-200 font-medium"
              >
                Product
              </Link>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white mb-5">
              Our Service
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="hover:text-white transition-colors duration-300"
                >
                  Farm Planning
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-white transition-colors duration-300"
                >
                  Management
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-white transition-colors duration-300"
                >
                  Farming
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-white transition-colors duration-300"
                >
                  Irrigation System
                </a>
              </li>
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
                <span>niyonagizerachel@gmail.com</span>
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
        <p className="text-center text-sm text-black">
          © {new Date().getFullYear()} Veteri-Tech. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;

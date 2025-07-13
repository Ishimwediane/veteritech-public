"use client";
import React from "react";
import { FaWhatsapp, FaFacebook, FaYoutube } from "react-icons/fa";
import { motion } from "framer-motion";
const Hero = () => {
  return (
    <div className="relative h-screen flex items-center justify-center overflow-hidden">
      <img
        src="/vetimage.jpg"
        alt="A descriptive alt text for your image"
        className="absolute inset-0 w-full h-full object-cover object-top -z-10"
      />
      <div className="absolute inset-0 bg-black/60 -z-10"></div>

      <div className="relative z-10 text-white p-4 max-w-6xl w-full">
        <motion.h1
          className="text-5xl md:text-6xl font-extrabold text-center"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Welcome to Veteri-Tech
        </motion.h1>

        <div className="mt-8 flex flex-col lg:flex-row items-center justify-center gap-12">
          <motion.p
            className="mt-4 text-lg text-left max-w-2xl"
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Lorem ipsum dolor, sit amet consectetur adipisicing elit. Eligendi,
            reiciendis. Quis maxime id voluptate exercitationem, suscipit fuga
            repudiandae nisi minima omnis ducimus quisquam, harum distinctio,
            hic amet voluptatibus ut dicta repellendus optio?
          </motion.p>

          <motion.div
            className="flex flex-col gap-6"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <motion.a
              href="#"
              className="text-3xl text-green-400"
              whileHover={{ scale: 1.2 }}
            >
              <FaWhatsapp />
            </motion.a>
            <motion.a
              href="#"
              className="text-3xl text-blue-500"
              whileHover={{ scale: 1.2 }}
            >
              <FaFacebook />
            </motion.a>
            <motion.a
              href="#"
              className="text-3xl text-red-500"
              whileHover={{ scale: 1.2 }}
            >
              <FaYoutube />
            </motion.a>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Hero;

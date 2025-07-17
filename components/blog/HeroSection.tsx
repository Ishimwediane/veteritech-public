"use client";
import { motion } from "framer-motion";

const HeroSection = () => {
  return (
    <header className="relative py-24 px-6 text-center text-white overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center animate-kenburns"
        style={{ backgroundImage: "url('/vetimage.jpg')" }}
      ></div>

      <div className="absolute inset-0 bg-black opacity-40 animate-pulse-subtle"></div>

      <div className="relative container mx-auto">
        <motion.h1
          className="text-5xl md:text-6xl font-extrabold text-center"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Welcome to Veteri-Tech
        </motion.h1>
        <div
          style={{ animationDelay: "0.4s", animationFillMode: "backwards" }}
          className="animate-fadeInUp"
        >
          <motion.p
            className="mt-4 text-lg text-center max-w-3xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Welcome to the forefront of veterinary innovation. We explore the
            cutting-edge technology and ideas shaping the future of animal care.
          </motion.p>
        </div>
      </div>
    </header>
  );
};

export default HeroSection;

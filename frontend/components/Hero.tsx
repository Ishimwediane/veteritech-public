"use client";
import React from "react";
import { FaWhatsapp, FaFacebook, FaYoutube, FaStethoscope, FaLeaf, FaHandshake } from "react-icons/fa";
import { motion } from "framer-motion";

const Hero = () => {
  return (
    <>
      {/* Hero Section */}
      <div className="relative h-screen flex items-center justify-center overflow-hidden">
        <img
          src="/vetimage.jpg"
          alt="Veteri-Tech background"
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
              Veteri-Tech is revolutionizing livestock care across Africa with smart solutions
              for animal nutrition, expert consultations, and reliable veterinary services.
            </motion.p>

            <motion.div
              className="flex flex-col gap-6"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <motion.a href="#" className="text-3xl text-green-400" whileHover={{ scale: 1.2 }}>
                <FaWhatsapp />
              </motion.a>
              <motion.a href="#" className="text-3xl text-blue-500" whileHover={{ scale: 1.2 }}>
                <FaFacebook />
              </motion.a>
              <motion.a href="#" className="text-3xl text-red-500" whileHover={{ scale: 1.2 }}>
                <FaYoutube />
              </motion.a>
            </motion.div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <section id="about" className="bg-[#f9fafb] py-16 px-6 text-center">
        <motion.div
          className="max-w-4xl mx-auto"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <h2 className="text-3xl font-bold text-green-800 mb-4">About Veteri-Tech</h2>
          <p className="text-gray-700 text-lg leading-relaxed">
            At Veteri-Tech, we believe in harnessing the power of technology to support sustainable farming.
            Our platform connects farmers to certified veterinarians, quality animal nutrition, and
            critical health resources.
          </p>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-green-800 mb-10">What We Offer</h2>
          <div className="grid md:grid-cols-3 gap-10 text-center">
            <motion.div
              className="p-6 rounded-xl shadow hover:shadow-xl border-t-4 border-green-600"
              whileHover={{ scale: 1.05 }}
            >
              <FaStethoscope className="text-green-600 text-4xl mb-4 mx-auto" />
              <h3 className="font-bold text-lg mb-2">24/7 Veterinary Access</h3>
              <p className="text-gray-600">
                Connect instantly with licensed vets for consultations, prescriptions,
                and animal care advice.
              </p>
            </motion.div>

            <motion.div
              className="p-6 rounded-xl shadow hover:shadow-xl border-t-4 border-green-600"
              whileHover={{ scale: 1.05 }}
            >
              <FaLeaf className="text-green-600 text-4xl mb-4 mx-auto" />
              <h3 className="font-bold text-lg mb-2">Nutritious Feed Solutions</h3>
              <p className="text-gray-600">
                Access top-quality animal feed products fortified with essential vitamins and minerals.
              </p>
            </motion.div>

            <motion.div
              className="p-6 rounded-xl shadow hover:shadow-xl border-t-4 border-green-600"
              whileHover={{ scale: 1.05 }}
            >
              <FaHandshake className="text-green-600 text-4xl mb-4 mx-auto" />
              <h3 className="font-bold text-lg mb-2">Farmer-Vet Collaboration</h3>
              <p className="text-gray-600">
                Build long-term partnerships with veterinary professionals for improved livestock care.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
        <center><h2 className="text-3xl font-bold mb-4">Partner with Veteri-Tech</h2></center>
        <p className="max-w-xl mx-auto mb-6">
          Whether you’re a farmer, vet, or agricultural enthusiast, we welcome you to join our mission
          in modernizing animal care across Africa.
        </p>
       
    </>
  );
};

export default Hero;

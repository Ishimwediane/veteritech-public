// frontend/app/components/about/Services.tsx

"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  FaStethoscope,
  FaPills,
  FaShoppingCart,
  FaUserMd,
} from "react-icons/fa";

const services = [
  {
    icon: <FaStethoscope size={40} className="mx-auto text-teal-500" />,
    title: "Veterinary Services",
    description:
      "Comprehensive medical, surgical, and dental care for your pets.",
  },
  {
    icon: <FaPills size={40} className="mx-auto text-teal-500" />,
    title: "Quality Products",
    description:
      "A curated selection of pet food, medications, and wellness products.",
  },
  {
    icon: <FaShoppingCart size={40} className="mx-auto text-teal-500" />,
    title: "Buy Products Online",
    description:
      "Conveniently order products from our online store for pickup or delivery.",
  },
  {
    icon: <FaUserMd size={40} className="mx-auto text-teal-500" />,
    title: "Find a Veterinarian",
    description:
      "Book an appointment with our experienced and caring veterinarians.",
  },
];

const Services = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const, // <-- THIS IS THE FIX
        stiffness: 100,
      },
    },
  };

  return (
    <div className="py-16 bg-green-300">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-bold text-gray-800 mb-12"
        >
          Our Service
        </motion.h2>
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {services.map((service, index) => (
            <motion.div
              key={index}
              className="bg-gray-200 p-6 rounded-lg shadow-emerald-600 hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
              variants={cardVariants}
            >
              <div className="mb-4">{service.icon}</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                {service.title}
              </h3>
              <p className="text-gray-600">{service.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default Services;

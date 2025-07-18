"use client";

import React from "react";
import { motion } from "framer-motion";

const VisionMission = () => {
  return (
    <div className="py-16 bg-white text-center overflow-hidden">
      <div className="max-w-4xl mx-auto px-4">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-bold text-black mb-4"
        >
          Our Vision & Mission
        </motion.h2>

        <div className="grid md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <h3 className="text-2xl font-semibold text-black mb-2">
              Our Vision
            </h3>
            <p className="text-black">
              A world where every pet has access to quality healthcare, and the
              bond between humans and animals is cherished and supported through
              every stage of life.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <h3 className="text-2xl font-semibold text-black mb-2">
              Our Mission
            </h3>
            <p className="text-black">
              To deliver outstanding veterinary services with a dedicated team,
              state-of-the-art technology, and a deep commitment to animal
              welfare, client education, and community service.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default VisionMission;

// components/FeatureSection.tsx
import { motion } from "framer-motion";

const FeatureSection = () => {
  return (
    <motion.div
      className="p-10 text-center"
      initial={{ opacity: 0, y: 100 }} // Start invisible and 100px down
      whileInView={{ opacity: 1, y: 0 }} // Animate when it enters the viewport
      viewport={{ once: true }} // Only animate once
      transition={{ duration: 0.8 }}
    >
      <h2 className="text-4xl font-bold">Our Amazing Features</h2>
      <p className="mt-4 max-w-3xl mx-auto">
        This whole section will fade and slide up when you scroll down to it.
      </p>
    </motion.div>
  );
};

export default FeatureSection;

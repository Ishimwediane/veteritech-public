"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { FaChevronDown } from "react-icons/fa";

const faqData = [
  {
    question: "How often should my pet see a vet?",
    answer:
      "For most adult pets, we recommend a wellness exam at least once a year. Puppies, kittens, and senior pets may need more frequent visits.",
  },
  {
    question: "What should I do in a pet emergency?",
    answer:
      "If your pet is experiencing an emergency, please call us immediately. If it is after hours, contact the nearest 24-hour emergency veterinary hospital.",
  },
  {
    question: "Is pet insurance worth it?",
    answer:
      "Pet insurance can be very helpful in managing unexpected costs for accidents and illnesses. We can provide information to help you choose a plan.",
  },
  {
    question: "What vaccinations does my pet need?",
    answer:
      "Vaccination needs vary based on your pet's age, lifestyle, and location. We will create a customized vaccination plan during your visit.",
  },
];

interface FaqItemProps {
  faq: {
    question: string;
    answer: string;
  };
  isOpen: boolean;
  onClick: () => void;
}

const FaqItem = ({ faq, isOpen, onClick }: FaqItemProps) => {
  return (
    <div className="bg-green-950 rounded-4xl shadow-md overflow-hidden transition-all duration-300">
      <button
        onClick={onClick}
        className="w-full p-6 flex justify-between items-center text-left"
      >
        <span className="text-lg font-medium text-white">{faq.question}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <FaChevronDown className=" h-5 w-5 text-white" />
        </motion.span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="answer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <p className="px-6 pb-6 text-white">{faq.answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FAQ = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const handleFaqClick = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <div className="py-16 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Frequently Asked Questions
        </h2>

        <div className="space-y-4">
          {faqData.map((faq, index) => (
            <FaqItem
              key={index}
              faq={faq}
              isOpen={openFaqIndex === index}
              onClick={() => handleFaqClick(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;

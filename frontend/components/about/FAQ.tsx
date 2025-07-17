"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { FaChevronDown } from "react-icons/fa";

type Faq = {
  id: number;
  question: string;
  answer: string;
  createdAt: string;
  updatedAt: string;
};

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
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://veteritech.onrender.com/faqs/faqs")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.faqs)) {
          setFaqs(data.faqs);
        }
      })
      .finally(() => setLoading(false));
  }, []);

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
          {loading ? (
            <p className="text-center">Loading FAQs...</p>
          ) : faqs.length === 0 ? (
            <p className="text-center">No FAQs found.</p>
          ) : (
            faqs.map((faq, index) => (
              <FaqItem
                key={faq.id}
                faq={faq}
                isOpen={openFaqIndex === index}
                onClick={() => handleFaqClick(index)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FAQ;

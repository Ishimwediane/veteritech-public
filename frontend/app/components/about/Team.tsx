"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface TeamMember {
  name: string;
  title: string;
  photo: string;
}

const Team = () => {
  const [teamData, setTeamData] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://veteritech.onrender.com/team/team")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.members)) {
          setTeamData(data.members);
        }
      })
      .finally(() => setLoading(false));
  }, []);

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
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  if (loading) {
    return (
      <div className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p>Loading team members...</p>
        </div>
      </div>
    );
  }

  if (teamData.length === 0) {
    return (
      <div className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p>No team members found. Please check your backend data.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-black mb-12">
          Meet Our Expert Team
        </h2>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {teamData.map((member, index) => (
            <motion.div
              key={index}
              className="text-center bg-gray-50 p-8 rounded-lg shadow-lg"
              variants={cardVariants}
              whileHover={{
                y: -10,
                scale: 1.05,
                boxShadow: "0px 15px 25px -5px rgba(0,0,0,0.1)",
              }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <img
                src={member.photo}
                alt={`Photo of ${member.name}`}
                className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-amber-500 mb-6"
              />
              <h3 className="text-xl font-bold text-black">{member.name}</h3>
              <p className="text-amber-500 font-medium mt-1">{member.title}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};
export default Team;

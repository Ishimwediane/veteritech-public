// frontend/app/about/page.tsx

import React from "react";
import VisionMission from "@/app/components/about/VisionMission";
import Services from "@/app/components/about/Services";
import FAQ from "@/app/components/about/FAQ";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

const AboutPage = () => {
  return (
    <main>
    
      <VisionMission />
      <Services />
      <FAQ />
    
    </main>
  );
};

export default AboutPage;

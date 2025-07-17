// frontend/app/about/page.tsx

import React from "react";
import VisionMission from "@/components/about/VisionMission";
import Services from "@/components/about/Services";
import FAQ from "@/components/about/FAQ";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Team from "@/components/about/Team";

const AboutPage = () => {
  return (
    <main>
      <Header />
      <VisionMission />
      <Services />
      <FAQ />
      <Team/>
      <Footer />
    </main>
  );
};

export default AboutPage;

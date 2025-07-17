"use client";

import HeroSection from "@/components/blog/HeroSection";
import BlogCard from "@/components/blog/BlogCard";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const blogPosts = [
  {
    image: "/veteritech1.jpg",
    title: "The Future of domestic animal Diagnostics is Here",
    description:
      "Explore how AI-powered diagnostics are helping veterinarians detect diseases earlier and more accurately than ever before.",
  },
  {
    image: "/veteritech2.jpg",
    title: "Wearable Tech for Proactive domestic animal Health",
    description:
      "From smart collars to activity trackers, discover how wearable devices are empowering domestic animals owners to monitor their companions' health.",
  },
  {
    image: "/veteritech3.jpg",
    title: "Telemedicine: Connecting Vets",
    description:
      "Learn about the rise of veterinary telemedicine and how it is making domestic animal care more accessible and convenient.",
  },
    {
        image: "/veteritech4.jpg",
        title: "Sustainable Practices in Veterinary Care",
        description:
        "Uncover the innovative approaches being adopted by veterinary clinics to reduce their environmental impact and promote sustainability.",
    },
    {
        image: "/veteritech5.jpg",
        title: "The Role of Robotics in Animal Surgery",
        description:
        "Delve into how robotic-assisted surgeries are enhancing precision and outcomes in complex veterinary procedures.",
    },
    {
        image: "/veteritech6.jpg",
        title: "Advancements in Veterinary Pharmaceuticals",
        description:
        "Stay updated on the latest breakthroughs in veterinary medicine that are improving treatment options for various animal species.",
    },
];

const BlogPage = () => {
  return (
    <div className="bg-white min-h-screen">
      <Header />
      <HeroSection />

      <main className="container mx-auto px-6 py-16">
        <h2 className="text-4xl font-bold text-center text-black mb-12">
          Latest Articles
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {blogPosts.map((post, index) => (
            <BlogCard
              key={index}
              image={post.image}
              title={post.title}
              description={post.description}
            />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default BlogPage;

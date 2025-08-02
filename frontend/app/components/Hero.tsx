"use client";
import React, { useEffect, useState } from "react";
import {
  FaWhatsapp,
  FaFacebook,
  FaYoutube,
  FaUserMd,
  FaStethoscope,
  FaShoppingCart,
  FaPills,
} from "react-icons/fa";
import { motion } from "framer-motion";
import Link from "next/link";
import { useProducts } from "../context/ProductContext";

const sectionVariant = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const Hero = () => {
  return (
    <div className="relative h-screen flex items-center justify-center overflow-hidden">
      <video
        autoPlay
        loop
        muted
        className="absolute inset-0 w-full h-full object-cover object-top -z-10"
      >
        <source src="/vetivideo.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-black/50 -z-10"></div>{" "}
      <div className="relative z-10 text-white p-4 max-w-6xl w-full">
        <motion.h1
          className="text-5xl md:text-6xl font-extrabold text-center"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Welcome to Veteri-Tech
        </motion.h1>

        <motion.p
          className="mt-4 text-lg text-center max-w-3xl mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Your one-stop solution for professional veterinary services, products,
          and expert care. We are dedicated to the health and happiness of your
          beloved Domestic animal, providing compassionate support every step of
          the way.
        </motion.p>

        <motion.div
          className="mt-8 flex justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <Link
            href="/login"
            className="px-8 py-3 bg-amber-500 text-white font-bold rounded-full hover:bg-amber-700 transition-colors"
          >
            Get Started
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

const WhoWeAre = () => (
  <motion.section
    className="py-20 bg-gray-50"
    variants={sectionVariant}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true }}
  >
    <div className="container mx-auto px-4">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold">Who We Are</h2>
        <p className="text-gray-600 mt-2">
          Dedicated to the health and well-being of your beloved domestic
          Animal.
        </p>
      </div>
      <div className="flex flex-col md:flex-row items-center gap-12">
        <motion.div
          className="md:w-1/2"
          initial={{ opacity: 0, x: -100 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <img
            src="/vetimage.jpg"
            alt="Veterinarian with domestic animal"
            className="rounded-lg shadow-lg"
          />
        </motion.div>
        <motion.div
          className="md:w-1/2"
          initial={{ opacity: 0, x: 100 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <p className="text-lg text-black">
            At Veteri-Tech, we are a passionate team of veterinary professionals
            committed to providing the highest standard of care. Our
            state-of-the-art facilities and compassionate approach ensure your
            pets are always in the best hands.
          </p>
          <div className="mt-6 flex justify-center md:justify-start gap-6">
            <h1 className="text-black text-lg font-bold">
              Our social Platforms
            </h1>
            <a
              href="#"
              className="text-3xl text-amber-500 hover:scale-1.2 transition-transform"
            >
              <FaWhatsapp />
            </a>
            <a
              href="#"
              className="text-3xl text-amber-500 hover:scale-1.2 transition-transform"
            >
              <FaFacebook />
            </a>
            <a
              href="#"
              className="text-3xl text-amber-500 hover:scale-1.2 transition-transform"
            >
              <FaYoutube />
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  </motion.section>
);

// const TrustedBy = () => (
//   <motion.section
//     className="py-12 bg-green-950 text-white"
//     initial={{ opacity: 0 }}
//     whileInView={{ opacity: 1 }}
//     transition={{ duration: 0.8 }}
//     viewport={{ once: true }}
//   >
//     <div className="container mx-auto px-4">
//       <h3 className="text-center text-xl font-semibold text-white mb-6">
//         Trusted By
//       </h3>
//       <div className="flex justify-center items-center gap-8 md:gap-12">
//         {/* Replace with actual logos */}
//         <span className="text-white font-bold text-2xl">PetCare</span>
//         <span className="text-white font-bold text-2xl">Animalis</span>
//         <span className="text-white font-bold text-2xl">HappyPaws</span>
//         <span className="text-white font-bold text-2xl">VetPlus</span>
//       </div>
//     </div>
//   </motion.section>
// );

const services = [
  {
    icon: <FaStethoscope size={40} className="mx-auto text-amber-500" />,
    title: "Veterinary Services",
    description:
      "Comprehensive medical, surgical, and dental care for your domestic animal.",
  },
  {
    icon: <FaPills size={40} className="mx-auto text-amber-500" />,
    title: "Quality Products",
    description:
      "A curated selection of domestic animal food, medications, and wellness products.",
  },
  {
    icon: <FaShoppingCart size={40} className="mx-auto text-amber-500" />,
    title: "Buy Products Online",
    description:
      "Conveniently order products from our online store for pickup or delivery.",
  },
  {
    icon: <FaUserMd size={40} className="mx-auto text-amber-500" />,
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
        type: "spring" as const,
        stiffness: 100,
      },
    },
  };

  return (
    <div className="py-16 bg-green-950">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-bold text-white mb-12"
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
              className="bg-white p-6 rounded-lg shadow-emerald-100 hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
              variants={cardVariants}
            >
              <div className="mb-4 text-amber-500">{service.icon}</div>
              <h3 className="text-xl font-semibold text-black mb-2">
                {service.title}
              </h3>
              <p className="text-black">{service.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

const FeaturedProducts = () => {
  const { products, isLoading, error } = useProducts();
  const featured = products.slice(0, 6);

  return (
    <motion.section
      className="py-20 bg-green-950 text-white"
      variants={sectionVariant}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold">Products</h2>
          <p className="text-white mt-2">
            Top-quality products for your domestic needs.
          </p>
        </div>
        {isLoading ? (
          <div className="text-center text-white">Loading products...</div>
        ) : error ? (
          <div className="text-center text-red-400">{error}</div>
        ) : featured.length === 0 ? (
          <div className="text-center text-white">No products found.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {featured.map((product) => (
              <motion.div
                key={product.id}
                className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 cursor-pointer"
                whileHover={{ scale: 1.03 }}
              >
                {product.photo && (
                  <div className="relative">
                    <img
                      src={product.photo}
                      alt={product.name}
                      className="h-56 w-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="text-lg font-bold text-gray-900 truncate">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-gray-600 text-sm flex-grow h-10">
                    {product.description}
                  </p>
                  <div className="flex justify-between items-center mt-4">
                    <p className="text-xl font-extrabold text-[#006838]">
                      {product.price.toLocaleString()} RWF
                    </p>
                    <div className="flex items-center">
                      <svg
                        className="h-5 w-5 text-yellow-400 mr-1"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.454a1 1 0 00-1.175 0l-3.38 2.454c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.05 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z" />
                      </svg>
                      <span className="text-sm text-gray-600">
                        {product.rating}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
        <div className="text-center mt-12">
          <a
            href="/product"
            className="px-8 py-3 bg-amber-500 text-white font-bold rounded-full hover:bg-amber-700 transition-colors"
          >
            View More
          </a>
        </div>
      </div>
    </motion.section>
  );
};

type ProductCardProps = {
  image: string;
  name: string;
};

const ProductCard = ({ image, name }: ProductCardProps) => (
  <motion.div
    className="bg-white rounded-lg shadow-lg overflow-hidden"
    whileHover={{ scale: 1.05 }}
  >
    <img src={image} alt={name} className="w-full h-56 object-cover" />
    <div className="p-6">
      <h3 className="text-xl font-bold">{name}</h3>
    </div>
  </motion.div>
);

type Testimony = {
  id: number;
  content: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

const Testimonials = () => {
  const [testimonies, setTestimonies] = useState<Testimony[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://veteritech.onrender.com/testimonies/testimonies")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.testimonies)) {
          setTestimonies(data.testimonies);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <motion.section
      className="py-20"
      variants={sectionVariant}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold">Testimonials</h2>
          <p className="text-black mt-2">What our clients say about us.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          {loading ? (
            <p className="col-span-2 text-center">Loading testimonials...</p>
          ) : testimonies.length === 0 ? (
            <p className="col-span-2 text-center">No testimonials found.</p>
          ) : (
            testimonies.map((t) => (
              <TestimonialCard
                key={t.id}
                text={t.content}
                author={`- ${t.name}`}
              />
            ))
          )}
        </div>
      </div>
    </motion.section>
  );
};

type TestimonialCardProps = {
  text: string;
  author: string;
};

const TestimonialCard = ({ text, author }: TestimonialCardProps) => (
  <motion.div
    className="bg-green-950 p-8 rounded-lg shadow-lg"
    initial={{ opacity: 0, scale: 0.9 }}
    whileInView={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.5 }}
    viewport={{ once: true }}
  >
    <p className="text-white text-lg italic">"{text}"</p>
    <p className="text-right text-white font-bold mt-4">{author}</p>
  </motion.div>
);

// const WhyTrustUs = () => (
//   <motion.section
//     className="py-20 bg-white"
//     variants={sectionVariant}
//     initial="hidden"
//     whileInView="visible"
//     viewport={{ once: true }}
//   >
//     <div className="container mx-auto px-4">
//       <div className="text-center mb-12">
//         <h2 className="text-4xl font-bold">Why Trust Us</h2>
//       </div>
//       <div className="flex flex-col md:flex-row items-center gap-12">
//         <motion.div
//           className="md:w-1/2"
//           initial={{ opacity: 0, scale: 0.8 }}
//           whileInView={{ opacity: 1, scale: 1 }}
//           transition={{ duration: 0.8 }}
//           viewport={{ once: true }}
//         >
//           {/* This flex container holds the two images together and applies a single shadow */}
//           <div className="flex  gap-10">
//             <img
//               src="/vet-team.jpg"
//               alt="Farmer inspecting plants in a modern greenhouse"
//               className="w-1/2 object-cover rounded-l-xl mb-16 " // Adjust margin for better alignment
//             />

//             <img
//               src="/vet-team1.jpg" // IMPORTANT: Replace with your second image
//               alt="A family of farmers standing in a barn"
//               className="w-1/2 object-cover rounded-r-xl mt-16"
//             />
//           </div>
//         </motion.div>
//         <div className="md:w-1/2">
//           <TrustPoint
//             title="Experienced Professionals"
//             description="Our team consists of certified veterinarians with years of experience."
//           />
//           <TrustPoint
//             title="Modern Technology"
//             description="We use the latest technology for accurate diagnosis and treatment."
//           />
//           <TrustPoint
//             title="Client-Centered Approach"
//             description="We prioritize clear communication and involve you in every step of your pet's care."
//           />
//         </div>
//       </div>
//     </div>
//   </motion.section>
// );

// type TrustPointProps = {
//   title: string;
//   description: string;
// };

// const TrustPoint = ({ title, description }: TrustPointProps) => (
//   <motion.div
//     className="mb-6"
//     initial={{ opacity: 0, x: 100 }}
//     whileInView={{ opacity: 1, x: 0 }}
//     transition={{ duration: 0.5, delay: 0.2 }}
//     viewport={{ once: true }}
//   >
//     <h3 className="text-2xl font-bold text-amber-500">{title}</h3>
//     <p className="text-black mt-1">{description}</p>
//   </motion.div>
// );

const FindVeterinary = () => (
  <motion.section
    className="py-20 bg-white text-black"
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    transition={{ duration: 0.8 }}
    viewport={{ once: true }}
  >
    <div className="container mx-auto px-4 text-center">
      <h2 className="text-4xl font-extrabold mb-4">
        Find a Veterinary Professional Near You
      </h2>
      <p className="mb-8 max-w-2xl mx-auto">
        Connect with our network of trusted veterinarians and schedule an
        appointment directly.
      </p>
      <Link
        href="/vets"
        className="px-10 py-4 bg-amber-500 text-white font-bold rounded-full hover:bg-amber-700 transition-colors text-lg"
      >
        Find Vets
      </Link>

      <div className="mt-8">
        <p className="text-sm">
          Or message a vet directly for quick questions.
        </p>
      </div>
    </div>
  </motion.section>
);

const HomePage = () => {
  return (
    <>
      <Hero />
      <WhoWeAre />
      {/* <TrustedBy /> */}
      <Services />
      <FeaturedProducts />
      <Testimonials />
      {/* <WhyTrustUs /> */}
      <FindVeterinary />
    </>
  );
};

export default HomePage;

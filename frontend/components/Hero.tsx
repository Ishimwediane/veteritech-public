"use client";
import React from "react";
import { FaWhatsapp, FaFacebook, FaYoutube, FaStethoscope, FaLeaf, FaHandshake } from "react-icons/fa";
import { motion } from "framer-motion";
import { FaPills,FaShoppingCart,FaUserMd } from 'react-icons/fa';


const sectionVariant = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.6 }
  }
};


const Hero = () => {
  return (
    <>
      {/* Hero Section */}
      <div className="relative h-screen flex items-center justify-center overflow-hidden">
        <img
          src="/vetimage.jpg"
          alt="Veteri-Tech background"
          className="absolute inset-0 w-full h-full object-cover object-top -z-10"
        />
        <div className="absolute inset-0 bg-black/60 -z-10"></div>

        <div className="relative z-10 text-white p-4 max-w-6xl w-full">
          <motion.h1
            className="text-5xl md:text-6xl font-extrabold text-center"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            Welcome to Veteri-Tech
          </motion.h1>

          <div className="mt-8 flex flex-col lg:flex-row items-center justify-center gap-12">
            <motion.p
              className="mt-4 text-lg text-left max-w-2xl"
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Veteri-Tech is revolutionizing livestock care across Africa with smart solutions
              for animal nutrition, expert consultations, and reliable veterinary services.
            </motion.p>

            <motion.div
              className="flex flex-col gap-6"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <motion.a href="#" className="text-3xl text-green-400" whileHover={{ scale: 1.2 }}>
                <FaWhatsapp />
              </motion.a>
              <motion.a href="#" className="text-3xl text-blue-500" whileHover={{ scale: 1.2 }}>
                <FaFacebook />
              </motion.a>
              <motion.a href="#" className="text-3xl text-red-500" whileHover={{ scale: 1.2 }}>
                <FaYoutube />
              </motion.a>
            </motion.div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <section id="about" className="bg-[#f9fafb] py-16 px-6 text-center">
        <motion.div
          className="max-w-4xl mx-auto"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <h2 className="text-3xl font-bold text-green-800 mb-4">About Veteri-Tech</h2>
          <p className="text-gray-700 text-lg leading-relaxed">
            At Veteri-Tech, we believe in harnessing the power of technology to support sustainable farming.
            Our platform connects farmers to certified veterinarians, quality animal nutrition, and
            critical health resources.
          </p>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-green-800 mb-10">What We Offer</h2>
          <div className="grid md:grid-cols-3 gap-10 text-center">
            <motion.div
              className="p-6 rounded-xl shadow hover:shadow-xl border-t-4 border-green-600"
              whileHover={{ scale: 1.05 }}
            >
              <FaStethoscope className="text-green-600 text-4xl mb-4 mx-auto" />
              <h3 className="font-bold text-lg mb-2">24/7 Veterinary Access</h3>
              <p className="text-gray-600">
                Connect instantly with licensed vets for consultations, prescriptions,
                and animal care advice.
              </p>
            </motion.div>

            <motion.div
              className="p-6 rounded-xl shadow hover:shadow-xl border-t-4 border-green-600"
              whileHover={{ scale: 1.05 }}
            >
              <FaLeaf className="text-green-600 text-4xl mb-4 mx-auto" />
              <h3 className="font-bold text-lg mb-2">Nutritious Feed Solutions</h3>
              <p className="text-gray-600">
                Access top-quality animal feed products fortified with essential vitamins and minerals.
              </p>
            </motion.div>

            <motion.div
              className="p-6 rounded-xl shadow hover:shadow-xl border-t-4 border-green-600"
              whileHover={{ scale: 1.05 }}
            >
              <FaHandshake className="text-green-600 text-4xl mb-4 mx-auto" />
              <h3 className="font-bold text-lg mb-2">Farmer-Vet Collaboration</h3>
              <p className="text-gray-600">
                Build long-term partnerships with veterinary professionals for improved livestock care.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
        <center><h2 className="text-3xl font-bold mb-4">Partner with Veteri-Tech</h2></center>
        <p className="max-w-xl mx-auto mb-6">
          Whether you’re a farmer, vet, or agricultural enthusiast, we welcome you to join our mission
          in modernizing animal care across Africa.
        </p>
       
    </>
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

const TrustedBy = () => (
  <motion.section
    className="py-12 bg-green-950 text-white"
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    transition={{ duration: 0.8 }}
    viewport={{ once: true }}
  >
    <div className="container mx-auto px-4">
      <h3 className="text-center text-xl font-semibold text-white mb-6">
        Trusted By
      </h3>
      <div className="flex justify-center items-center gap-8 md:gap-12">
        {/* Replace with actual logos */}
        <span className="text-white font-bold text-2xl">PetCare</span>
        <span className="text-white font-bold text-2xl">Animalis</span>
        <span className="text-white font-bold text-2xl">HappyPaws</span>
        <span className="text-white font-bold text-2xl">VetPlus</span>
      </div>
    </div>
  </motion.section>
);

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

const FeaturedProducts = () => (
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
      <div className="grid md:grid-cols-3 gap-8">
        <ProductCard image="/product1.jpg" name="Premium Pet Food" />
        <ProductCard image="/product2.jpg" name="Advanced Joint Care" />
        <ProductCard image="/product3.jpg" name="Natural Calming Chews" />
      </div>
      <div className="text-center mt-12">
        <a
          href="/products"
          className="px-8 py-3 bg-amber-500 text-white font-bold rounded-full hover:bg-black transition-colors"
        >
          View More
        </a>
      </div>
    </div>
  </motion.section>
);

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

const WhyTrustUs = () => (
  <motion.section
    className="py-20 bg-white"
    variants={sectionVariant}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true }}
  >
    <div className="container mx-auto px-4">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold">Why Trust Us</h2>
      </div>
      <div className="flex flex-col md:flex-row items-center gap-12">
        <motion.div
          className="md:w-1/2"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          {/* This flex container holds the two images together and applies a single shadow */}
          <div className="flex  gap-10">
            <img
              src="/vet-team.jpg"
              alt="Farmer inspecting plants in a modern greenhouse"
              className="w-1/2 object-cover rounded-l-xl mb-16 " // Adjust margin for better alignment
            />

            <img
              src="/vet-team1.jpg" // IMPORTANT: Replace with your second image
              alt="A family of farmers standing in a barn"
              className="w-1/2 object-cover rounded-r-xl mt-16"
            />
          </div>
        </motion.div>
        <div className="md:w-1/2">
          <TrustPoint
            title="Experienced Professionals"
            description="Our team consists of certified veterinarians with years of experience."
          />
          <TrustPoint
            title="Modern Technology"
            description="We use the latest technology for accurate diagnosis and treatment."
          />
          <TrustPoint
            title="Client-Centered Approach"
            description="We prioritize clear communication and involve you in every step of your pet's care."
          />
        </div>
      </div>
    </div>
  </motion.section>
);

type TrustPointProps = {
  title: string;
  description: string;
};

const TrustPoint = ({ title, description }: TrustPointProps) => (
  <motion.div
    className="mb-6"
    initial={{ opacity: 0, x: 100 }}
    whileInView={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.5, delay: 0.2 }}
    viewport={{ once: true }}
  >
    <h3 className="text-2xl font-bold text-amber-500">{title}</h3>
    <p className="text-black mt-1">{description}</p>
  </motion.div>
);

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
      <a
        href="/veterinarians"
        className="px-10 py-4 bg-amber-500 text-white font-bold rounded-full hover:bg-black transition-colors text-lg"
      >
        Find a Veterinary
      </a>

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
      <TrustedBy />
      <Services />
      <FeaturedProducts />
      <Testimonials />
      <WhyTrustUs />
      <FindVeterinary />
    </>
  );
};

export default HomePage;

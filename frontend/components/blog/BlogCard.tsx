"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface BlogCardProps {
  image: string;
  title: string;
  description: string;
}

const BlogCard = ({ image, title, description }: BlogCardProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);

          observer.unobserve(cardRef.current!);
        }
      },
      { threshold: 0.05 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className={`group bg-white rounded-lg shadow-green-950 overflow-hidden transform transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl ${
        isVisible ? "animate-fadeInUp" : "opacity-0"
      }`}
    >
      <div className="relative overflow-hidden">
        <Image
          src={image}
          alt={title}
          width={500}
          height={300}
          className="object-cover w-full h-56 transition-transform duration-500 group-hover:animate-shake"
        />
      </div>
      <div className="p-6">
        <h3 className="text-2xl font-bold text-black mb-3">{title}</h3>
        <p className="text-black leading-relaxed mb-6">{description}</p>

        <Link
          href="/contact"
          className="px-8 py-3 bg-amber-500 text-white font-bold rounded-full hover:bg-black transition-colors"
        >
          View More
        </Link>
      </div>
    </div>
  );
};

export default BlogCard;

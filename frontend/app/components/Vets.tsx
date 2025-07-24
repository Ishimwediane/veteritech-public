"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import {
  Search,
  Mail,
  MapPin,
  Clock,
  MessageSquare,
  User,
  Camera,
  Loader2,
} from "lucide-react";

// --- INTERFACES & COMPONENTS (Unchanged) ---
interface Veterinarian {
  id: number;
  name: string;
  email: string;
  profilePictureUrl?: string;
  role: string;
  specialization: string | null;
  availability: string | null;
  address: string | null;
  createdAt: string;
}
interface ApiResponse {
  success: boolean;
  message: string;
  data: {
    veterinarians: Veterinarian[];
  };
}
const Input = ({
  placeholder,
  value,
  onChange,
  className = "",
}: {
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}) => (
  <input
    type="text"
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    className={`flex h-12 w-full rounded-full border border-gray-300 bg-white px-4 py-2 text-md placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-shadow hover:shadow-sm ${className}`}
  />
);
const Button = ({
  onClick,
  children,
  className = "",
  disabled = false,
}: {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`w-full inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);
const Skeleton = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-gray-200 ${className}`} />
);

// --- MAIN VETERINARIANS PAGE COMPONENT ---
export default function VeterinariansPage() {
  const [veterinarians, setVeterinarians] = useState<Veterinarian[]>([]);
  const [filteredVeterinarians, setFilteredVeterinarians] = useState<
    Veterinarian[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [uploadingVetId, setUploadingVetId] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // All logic is unchanged
  useEffect(() => {
    const fetchVeterinarians = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          "https://veteritech.onrender.com/users/users/veterinarians"
        );
        if (!response.ok) throw new Error("Network response was not ok.");
        const data: ApiResponse = await response.json();
        if (data.success) {
          setVeterinarians(data.data.veterinarians);
          setFilteredVeterinarians(data.data.veterinarians);
        } else {
          throw new Error(data.message || "Failed to fetch data.");
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "An unexpected error occurred."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchVeterinarians();
  }, []);

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const filteredData = veterinarians.filter(
      (vet) =>
        vet.name.toLowerCase().includes(lowercasedFilter) ||
        (vet.specialization &&
          vet.specialization.toLowerCase().includes(lowercasedFilter)) ||
        (vet.address && vet.address.toLowerCase().includes(lowercasedFilter))
    );
    setFilteredVeterinarians(filteredData);
  }, [searchTerm, veterinarians]);

  const handleChatClick = (vetId: number) => {
    if (isAuthenticated) {
      alert(`Starting chat with Vet ID: ${vetId}`);
    } else {
      router.push("/login");
    }
  };

  const handleEditPhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !user || user.role !== "veterinarian") return;
    setUploadingVetId(user.id);
    setUploadError(null);
    const formData = new FormData();
    formData.append("profileImage", file);
    try {
      const response = await fetch(
        `https://veteritech.onrender.com/users/veterinarians/${user.id}/profile-picture`,
        {
          method: "POST",
          body: formData,
        }
      );
      if (!response.ok) {
        throw new Error("Photo upload failed. Please try again.");
      }
      const result = await response.json();
      setVeterinarians((prevVets) =>
        prevVets.map((vet) =>
          vet.id === user.id
            ? { ...vet, profilePictureUrl: result.data.newUrl }
            : vet
        )
      );
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "An error occurred.");
    } finally {
      setUploadingVetId(null);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  };

  const renderContent = () => {
    // --- FIX: RESTORED LOADING UI ---
    if (loading) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4"
            >
              <div className="flex items-center gap-4">
                <Skeleton className="h-20 w-20 rounded-full" />
                <div className="w-full space-y-2">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-10 w-full mt-4 rounded-md" />
            </div>
          ))}
        </div>
      );
    }

    // --- FIX: RESTORED ERROR UI ---
    if (error) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold text-red-600">
            Failed to Load Veterinarians
          </h2>
          <p className="text-gray-500 mt-2 mb-4">{error}</p>
        </div>
      );
    }

    // --- FIX: RESTORED NO-RESULTS UI ---
    if (!loading && filteredVeterinarians.length === 0) {
      return (
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold text-gray-700">
            No Veterinarians Found
          </h2>
          <p className="text-gray-500 mt-2">
            {searchTerm
              ? "Try adjusting your search terms."
              : "Please check back later."}
          </p>
        </div>
      );
    }

    return (
      <>
        <input
          type="file"
          ref={fileInputRef}
          hidden
          accept="image/png, image/jpeg"
          onChange={handleFileChange}
        />
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredVeterinarians.map((vet) => {
            const isCurrentUser =
              isAuthenticated &&
              user?.role === "veterinarian" &&
              user.id === vet.id;

            return (
              <motion.div
                key={vet.id}
                // variants={cardVariants}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col p-6 origin-center"
              >
                <div className="flex-grow space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                        {vet.profilePictureUrl ? (
                          <img
                            src={vet.profilePictureUrl}
                            alt={vet.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-10 h-10 text-gray-400" />
                        )}
                      </div>
                      {uploadingVetId === vet.id && (
                        <div className="absolute inset-0 bg-white bg-opacity-70 flex items-center justify-center rounded-full">
                          <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
                        </div>
                      )}
                      {isCurrentUser && !uploadingVetId && (
                        <button
                          onClick={handleEditPhotoClick}
                          aria-label="Edit profile photo"
                          className="absolute -bottom-1 -right-1 bg-green-600 text-white p-1.5 rounded-full hover:bg-green-700 transition-all shadow-md"
                        >
                          <Camera className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {vet.name}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">
                        {vet.email}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3 pt-4 border-t border-gray-100">
                    {vet.address && (
                      <div className="flex items-start gap-3 text-gray-700">
                        <MapPin className="h-5 w-5 text-gray-400 flex-shrink-0 mt-0.5" />
                        <span>{vet.address}</span>
                      </div>
                    )}
                    {vet.availability && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Clock className="h-5 w-5 text-gray-400 flex-shrink-0" />
                        <span>{vet.availability}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-6">
                  <Button
                    onClick={() => handleChatClick(vet.id)}
                    className="bg-amber-500 text-white px-6 py-2 rounded-xl text-lg font-bold hover:bg-black"
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Chat with Vet
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
            Find a Veterinarian
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-600">
            Connect with our network of trusted and professional veterinarians.
          </p>
          <div className="mt-8 relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Search by name, specialization, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12"
            />
          </div>
        </div>
        {renderContent()}
      </div>
    </div>
  );
}

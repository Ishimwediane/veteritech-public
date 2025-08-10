'use client';

import React, { useState, useEffect } from 'react';
import { Search, Star } from 'lucide-react';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
<<<<<<< HEAD
import { Info } from 'lucide-react';
=======
>>>>>>> dash

interface Veterinarian {
  id: number;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
  isActive: boolean;
  specialization: string | null;
  availability: string | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
  averageRating?: number;
  hasRated?: boolean;
<<<<<<< HEAD
  cv?: CV | null;
}

interface CV {
  id: number;
  userId: number;
  fileUrl: string;
  parsedData: {
    bio: string;
    skills: string[];
    summary: string | null;
    projects: any[];
    education: Array<{
      year: string;
      degree: string;
      institution: string;
    }>;
    experience: Array<{
      title: string;
      company: string;
      endDate: string;
      startDate: string;
      description: string;
    }>;
    certificates: Array<{
      name: string;
      year: string | null;
      issuer: string | null;
    }>;
  };
  createdAt: string;
  updatedAt: string;
=======
>>>>>>> dash
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: {
    veterinarians: Veterinarian[];
  };
}

interface Rating {
  id: number;
  userId: number;
  veterinarianId: number;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

<<<<<<< HEAD
// Star display component with orange stars
=======
// ⭐ Star Display for average ratings
>>>>>>> dash
const StarDisplay = ({ rating = 0 }: { rating?: number }) => (
  <div className="flex space-x-1 mt-1">
    {[1, 2, 3, 4, 5].map((val) => (
      <Star
        key={val}
        className={`h-4 w-4 ${
<<<<<<< HEAD
          val <= Math.round(rating) ? 'text-orange-500 fill-orange-500' : 'text-gray-300'
=======
          val <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
>>>>>>> dash
        }`}
      />
    ))}
  </div>
);

<<<<<<< HEAD
// Interactive star rating with orange stars
=======
// ⭐ Interactive Rating
>>>>>>> dash
const StarRating = ({ rating, setRating }: { rating: number; setRating: (val: number) => void }) => (
  <div className="flex space-x-1 mt-2">
    {[1, 2, 3, 4, 5].map((val) => (
      <Star
        key={val}
        className={`h-6 w-6 cursor-pointer ${
<<<<<<< HEAD
          val <= rating ? 'text-orange-500 fill-orange-500' : 'text-gray-300'
=======
          val <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
>>>>>>> dash
        }`}
        onClick={() => setRating(val)}
      />
    ))}
  </div>
);

export default function VeterinariansPage() {
  const [veterinarians, setVeterinarians] = useState<Veterinarian[]>([]);
  const [filteredVeterinarians, setFilteredVeterinarians] = useState<Veterinarian[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
<<<<<<< HEAD
  
  // For detailed modal
  const [selectedVet, setSelectedVet] = useState<Veterinarian | null>(null);
  
  // For rating modal
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
=======
  const [selectedVet, setSelectedVet] = useState<Veterinarian | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [showModal, setShowModal] = useState(false);
>>>>>>> dash
  const [submitting, setSubmitting] = useState(false);
  const [vetRatings, setVetRatings] = useState<Rating[]>([]);
  const [vetRatingsMap, setVetRatingsMap] = useState<{ [key: number]: Rating[] }>({});

<<<<<<< HEAD
  // CV Viewer modal
  const [cvViewerOpen, setCvViewerOpen] = useState(false);
  const [selectedCV, setSelectedCV] = useState<CV['parsedData'] | null>(null);

  const getCurrentUserId = () => {
    const userId = localStorage.getItem('userId');
=======
  // ✅ Get current user ID
  const getCurrentUserId = () => {
    const userId = localStorage.getItem('userId'); // ensure userId is stored on login
>>>>>>> dash
    return userId ? parseInt(userId) : null;
  };

  useEffect(() => {
    fetchVeterinarians();
  }, []);

  useEffect(() => {
    setFilteredVeterinarians(
      veterinarians.filter(
        (vet) =>
          vet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          vet.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (vet.specialization && vet.specialization.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    );
  }, [searchTerm, veterinarians]);

  // Fetch vets and their CVs
  const fetchVeterinarians = async () => {
    try {
      setLoading(true);
      const res = await fetch('https://veteritech.onrender.com/users/users/veterinarians');
      if (!res.ok) throw new Error('Failed to fetch veterinarians');

      const data: ApiResponse = await res.json();
      if (!data.success) throw new Error(data.message);

      const vets = data.data.veterinarians;
<<<<<<< HEAD

      // Fetch each vet's CV
      const vetsWithCVs = await Promise.all(
        vets.map(async (vet) => {
          try {
            const cvRes = await fetch(`https://veteritech.onrender.com/user/${vet.id}/cv`);
            if (!cvRes.ok) throw new Error('CV not found');
            const cvData = await cvRes.json();

            return {
              ...vet,
              cv: cvData.success ? cvData.data : null,
            };
          } catch {
            return { ...vet, cv: null };
          }
        })
      );

      setVeterinarians(vetsWithCVs);
      setFilteredVeterinarians(vetsWithCVs);

      vetsWithCVs.forEach((vet) => fetchVetRatings(vet.id));
=======
      setVeterinarians(vets);
      setFilteredVeterinarians(vets);

      // ✅ Fetch ratings for each vet
      vets.forEach((vet) => fetchVetRatings(vet.id));
>>>>>>> dash
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fetchVetRatings = async (vetId: number) => {
    try {
      const token = localStorage.getItem('authToken');
      const currentUserId = getCurrentUserId();

      const res = await fetch(`https://veteritech.onrender.com/vets/${vetId}/ratings`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch ratings');

      const ratings: Rating[] = data.ratings || data.data?.ratings || [];
      setVetRatingsMap((prev) => ({ ...prev, [vetId]: ratings }));

<<<<<<< HEAD
      const avg = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length : undefined;

      const userHasRated = currentUserId ? ratings.some((r) => r.userId === currentUserId) : false;

=======
      // ✅ Calculate average rating
      const avg = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length : undefined;

      // ✅ Determine if current user has rated
      const userHasRated = currentUserId ? ratings.some((r) => r.userId === currentUserId) : false;

      // ✅ Update vet's state to reflect rating info
>>>>>>> dash
      setVeterinarians((prev) =>
        prev.map((v) => (v.id === vetId ? { ...v, averageRating: avg, hasRated: userHasRated } : v))
      );
    } catch (err) {
      console.error('Error fetching ratings:', err);
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
<<<<<<< HEAD

  const updateVetRatingLocally = (vetId: number, newRating: number) => {
    setVeterinarians((prev) =>
      prev.map((vet) => (vet.id === vetId ? { ...vet, averageRating: newRating, hasRated: true } : vet))
    );
  };

  const submitRating = async () => {
    if (!selectedVet || rating === 0) {
      toast.error('Please select a rating.');
      return;
    }

    const token = localStorage.getItem('authToken');
    if (!token) {
      toast.error('You are not authenticated.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('https://veteritech.onrender.com/vets/ratings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ veterinarianId: selectedVet.id, rating, comment }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to submit rating');

      toast.success('✅ Rating submitted successfully!');
      setShowRatingModal(false);

      fetchVetRatings(selectedVet.id);
      updateVetRatingLocally(selectedVet.id, rating);

      setRating(0);
      setComment('');
    } catch (e: any) {
      toast.error(`❌ ${e.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Open CV viewer modal with selected CV data
  const openCVViewer = (cv: CV | null) => {
    if (!cv || !cv.parsedData) {
      toast.error('No CV data available');
      return;
    }
    setSelectedCV(cv.parsedData);
    setCvViewerOpen(true);
  };

  if (loading) return <div className="p-8 text-center text-gray-700">Loading veterinarians...</div>;
  if (error) return <div className="p-8 text-center text-red-600 font-semibold">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      <Toaster position="top-right" reverseOrder={false} />

      <div className="container mx-auto px-6 py-12 max-w-7xl">
        <h1 className="text-4xl font-extrabold mb-3 tracking-tight text-gray-900">Veterinarians Directory</h1>
        <p className="text-lg text-gray-600 mb-10">Browse through {veterinarians.length} skilled veterinarians</p>

        {/* Search */}
        <div className="relative max-w-md mx-auto mb-10">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search by name, email, specialization..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 w-full rounded-lg border border-gray-300 bg-white py-3 px-4 text-gray-700 placeholder-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-300 transition"
          />
        </div>

        {/* Vet Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredVeterinarians.map((vet) => (
            <div
              key={vet.id}
              className="bg-white rounded-xl shadow-lg p-6 flex flex-col justify-between hover:shadow-2xl transition-shadow duration-300"
            >
              <div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-1">{vet.name}</h3>
                {vet.specialization && <p className="text-md text-orange-600 font-medium mb-1">{vet.specialization}</p>}
                {vet.address && <p className="text-gray-600 mb-3">{vet.address}</p>}
                <p className="text-sm text-gray-400">Joined {formatDate(vet.createdAt)}</p>
              </div>

              <button
                onClick={() => setSelectedVet(vet)}
                className="mt-6 w-full bg-none  text-white font-semibold py-3 rounded-lg shadow-md transition-colors"
              >
                 <Info className="h-7 w-7 text-orange-500 hover:text-orange-600 ml-[90%]" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Info Modal */}
      {selectedVet && (
        <div className="fixed inset-0 bg-black bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-8 relative shadow-2xl">
            <button
              onClick={() => setSelectedVet(null)}
              className="absolute top-5 right-5 text-gray-600 hover:text-gray-900 text-3xl font-bold focus:outline-none"
              aria-label="Close details"
            >
              &times;
            </button>
            <h2 className="text-3xl font-bold mb-4 text-gray-900">{selectedVet.name}</h2>
            <p className="mb-2 text-gray-700">
              <span className="font-semibold">Email:</span> {selectedVet.email}
            </p>
            {selectedVet.specialization && (
              <p className="mb-2 text-orange-600 font-semibold">
                <span className="font-semibold text-gray-700">Specialization:</span> {selectedVet.specialization}
              </p>
            )}
            {selectedVet.address && (
              <p className="mb-4 text-gray-600">
                <span className="font-semibold">Location:</span> {selectedVet.address}
              </p>
            )}
            <p className="mb-6 text-sm text-gray-400">Joined {formatDate(selectedVet.createdAt)}</p>

            <div>
              <h3 className="font-semibold text-lg mb-1 text-gray-800">Average Rating</h3>
              <StarDisplay rating={selectedVet.averageRating} />
              <p className="text-sm text-gray-600 mb-6">
                {selectedVet.averageRating ? selectedVet.averageRating.toFixed(1) : 'No ratings yet'}
              </p>

              <div className="flex flex-wrap gap-4">
                <Link href={`/farmer/messages/chart/${selectedVet.id}`}>
                  <button className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-shadow shadow-md">
                    Message
                  </button>
                </Link>
                <button
                  onClick={() => {
                    setShowRatingModal(true);
                    setVetRatings(vetRatingsMap[selectedVet.id] || []);
                    setRating(0);
                    setComment('');
                  }}
                  disabled={selectedVet.hasRated}
                  className={`px-6 py-2 rounded-lg font-semibold transition-shadow shadow-md ${
                    selectedVet.hasRated
                      ? 'bg-gray-400 cursor-not-allowed text-gray-700'
                      : 'bg-orange-500 hover:bg-orange-600 text-white'
                  }`}
                >
                  {selectedVet.hasRated ? 'Already Rated' : 'Rate'}
                </button>

                {selectedVet.cv && (
                  <button
                    onClick={() => openCVViewer(selectedVet.cv)}
                    className="px-6 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg font-semibold shadow-md"
                  >
                    View CV
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rating Modal */}
      {showRatingModal && selectedVet && (
        <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl">
            <button
              onClick={() => setShowRatingModal(false)}
              className="absolute top-5 right-5 text-gray-600 hover:text-gray-900 text-3xl font-bold focus:outline-none"
              aria-label="Close rating modal"
            >
              &times;
            </button>
            <h2 className="text-xl font-semibold mb-4 text-gray-900">Rate {selectedVet.name}</h2>
            <StarRating rating={rating} setRating={setRating} />
            <textarea
              className="w-full border border-gray-300 rounded-md p-3 mt-4 text-gray-700 placeholder-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-300 transition"
              placeholder="Leave a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
            />
            {vetRatings.length > 0 && (
              <div className="mt-5 border-t border-gray-200 pt-3 max-h-48 overflow-y-auto">
                <h3 className="font-semibold mb-2 text-gray-900">Previous Ratings</h3>
                {vetRatings.map((r) => (
                  <div key={r.id} className="mb-3 border-b border-gray-200 pb-2">
                    <div className="flex items-center space-x-2">
                      <StarDisplay rating={r.rating} />
                      <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-gray-700">{r.comment || 'No comment'}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowRatingModal(false)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-5 py-2 rounded-lg font-semibold transition"
              >
                Cancel
              </button>
              <button
                onClick={submitRating}
                disabled={submitting}
                className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CV Viewer Modal */}
      {cvViewerOpen && selectedCV && (
        <div className="fixed inset-0 bg-black bg-opacity-80 backdrop-blur-sm flex items-center justify-center z-50 p-6 overflow-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-8 relative shadow-2xl">
            <button
              onClick={() => setCvViewerOpen(false)}
              className="absolute top-5 right-5 text-gray-600 hover:text-gray-900 text-3xl font-bold focus:outline-none"
              aria-label="Close CV viewer"
            >
              &times;
            </button>
            <h2 className="text-3xl font-bold mb-6 text-gray-900">Curriculum Vitae</h2>

            {/* Bio */}
            {selectedCV.bio && (
              <section className="mb-6">
                <h3 className="font-semibold text-xl mb-2 text-gray-800">Bio</h3>
                <p className="text-gray-700">{selectedCV.bio}</p>
              </section>
            )}

            {/* Skills */}
            {selectedCV.skills && selectedCV.skills.length > 0 && (
              <section className="mb-6">
                <h3 className="font-semibold text-xl mb-2 text-gray-800">Skills</h3>
                <ul className="list-disc list-inside flex flex-wrap gap-3 text-gray-700">
                  {selectedCV.skills.map((skill, i) => (
                    <li
                      key={i}
                      className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium select-none"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Summary */}
            {selectedCV.summary && (
              <section className="mb-6">
                <h3 className="font-semibold text-xl mb-2 text-gray-800">Summary</h3>
                <p className="text-gray-700">{selectedCV.summary}</p>
              </section>
            )}

            {/* Education */}
            {selectedCV.education && selectedCV.education.length > 0 && (
              <section className="mb-6">
                <h3 className="font-semibold text-xl mb-2 text-gray-800">Education</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {selectedCV.education.map((edu, i) => (
                    <li key={i}>
                      <span className="font-semibold">{edu.year}</span> — {edu.degree} at {edu.institution}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Experience */}
            {selectedCV.experience && selectedCV.experience.length > 0 && (
              <section className="mb-6">
                <h3 className="font-semibold text-xl mb-2 text-gray-800">Experience</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  {selectedCV.experience.map((exp, i) => (
                    <li key={i}>
                      <strong>{exp.title}</strong> at {exp.company} ({exp.startDate} - {exp.endDate})
                      <p className="mt-1">{exp.description}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Certificates */}
            {selectedCV.certificates && selectedCV.certificates.length > 0 && (
              <section>
                <h3 className="font-semibold text-xl mb-2 text-gray-800">Certificates</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {selectedCV.certificates.map((cert, i) => (
                    <li key={i}>
                      {cert.name} {cert.year ? `(${cert.year})` : ''} {cert.issuer ? `- ${cert.issuer}` : ''}
                    </li>
                  ))}
                </ul>
              </section>
            )}
=======

  const updateVetRatingLocally = (vetId: number, newRating: number) => {
    setVeterinarians((prev) =>
      prev.map((vet) => (vet.id === vetId ? { ...vet, averageRating: newRating, hasRated: true } : vet))
    );
  };

  const submitRating = async () => {
    if (!selectedVet || rating === 0) {
      toast.error('Please select a rating.');
      return;
    }

    const token = localStorage.getItem('authToken');
    if (!token) {
      toast.error('You are not authenticated.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('https://veteritech.onrender.com/vets/ratings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ veterinarianId: selectedVet.id, rating, comment }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to submit rating');

      toast.success('✅ Rating submitted successfully!');
      setShowModal(false);

      // Refresh this vet's ratings and mark as rated
      fetchVetRatings(selectedVet.id);
      updateVetRatingLocally(selectedVet.id, rating);

      setRating(0);
      setComment('');
    } catch (e: any) {
      toast.error(`❌ ${e.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toaster container */}
      <Toaster position="top-right" reverseOrder={false} />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <h1 className="text-3xl font-bold mb-2">Veterinarians Directory</h1>
        <p className="text-gray-600 mb-6">Browse {veterinarians.length} registered veterinarians</p>

        {/* Search */}
        <div className="relative max-w-md mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search by name, email, specialization..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full border rounded p-2"
          />
        </div>

        {/* Vet Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVeterinarians.map((vet) => (
            <div key={vet.id} className="bg-white rounded-lg p-4 shadow-sm hover:shadow-lg">
              <h3 className="font-semibold text-lg">{vet.name}</h3>

              {/* Average Rating */}
              <StarDisplay rating={vet.averageRating} />
              <p className="text-xs text-gray-500">
                {vet.averageRating ? vet.averageRating.toFixed(1) : 'No ratings yet'}
              </p>

              <p className="text-sm text-gray-600 mt-2">{vet.email}</p>
              {vet.specialization && <p className="text-sm">{vet.specialization}</p>}
              {vet.address && <p className="text-sm">{vet.address}</p>}
              <p className="text-xs text-gray-400">Joined {formatDate(vet.createdAt)}</p>

              <div className="flex gap-2 mt-3">
                <Link href={`/farmer/messages/chart/${vet.id}`}>
                  <button className="bg-green-600 text-white px-3 py-1 rounded">Message</button>
                </Link>
                <button
                  disabled={vet.hasRated} // ✅ prevents clicks when true
                  onClick={() => {
                    if (vet.hasRated) return; // ✅ ensures no action occurs
                    setSelectedVet(vet);
                    setShowModal(true);
                    setVetRatings(vetRatingsMap[vet.id] || []);
                    setRating(0);
                    setComment('');
                  }}
                  className={`px-3 py-1 rounded font-semibold transition ${
                    vet.hasRated
                      ? 'bg-gray-500 text-white cursor-not-allowed opacity-70'
                      : 'bg-yellow-500 text-white hover:bg-yellow-600'
                  }`}
                >
                  {vet.hasRated ? 'Has Rated' : 'Rate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rating Modal */}
      {showModal && selectedVet && (
        <div className="fixed inset-0 bg-gray-800/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold mb-3">Rate {selectedVet.name}</h2>
            <StarRating rating={rating} setRating={setRating} />
            <textarea
              className="w-full border rounded p-2 mt-3"
              placeholder="Leave a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            {/* Display previous ratings */}
            {vetRatings.length > 0 && (
              <div className="mt-4 border-t pt-2 max-h-48 overflow-y-auto">
                <h3 className="font-semibold mb-2">Previous Ratings</h3>
                {vetRatings.map((r) => (
                  <div key={r.id} className="mb-3 border-b pb-1">
                    <div className="flex items-center space-x-2">
                      <StarDisplay rating={r.rating} />
                      <span className="text-xs text-gray-500">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm">{r.comment || 'No comment'}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowModal(false)} className="bg-gray-300 px-4 py-2 rounded">
                Cancel
              </button>
              <button
                onClick={submitRating}
                disabled={submitting}
                className="bg-amber-500 text-white px-4 py-2 rounded"
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
>>>>>>> dash
          </div>
        </div>
      )}
    </div>
  );
}

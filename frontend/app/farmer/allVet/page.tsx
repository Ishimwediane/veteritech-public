'use client';

import React, { useState, useEffect } from 'react';
import { Search, Star } from 'lucide-react';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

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

// ⭐ Star Display for average ratings
const StarDisplay = ({ rating = 0 }: { rating?: number }) => (
  <div className="flex space-x-1 mt-1">
    {[1, 2, 3, 4, 5].map((val) => (
      <Star
        key={val}
        className={`h-4 w-4 ${
          val <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
        }`}
      />
    ))}
  </div>
);

// ⭐ Interactive Rating
const StarRating = ({ rating, setRating }: { rating: number; setRating: (val: number) => void }) => (
  <div className="flex space-x-1 mt-2">
    {[1, 2, 3, 4, 5].map((val) => (
      <Star
        key={val}
        className={`h-6 w-6 cursor-pointer ${
          val <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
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
  const [selectedVet, setSelectedVet] = useState<Veterinarian | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [vetRatings, setVetRatings] = useState<Rating[]>([]);
  const [vetRatingsMap, setVetRatingsMap] = useState<{ [key: number]: Rating[] }>({});

  // ✅ Get current user ID
  const getCurrentUserId = () => {
    const userId = localStorage.getItem('userId'); // ensure userId is stored on login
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

  const fetchVeterinarians = async () => {
    try {
      setLoading(true);
      const res = await fetch('https://veteritech.onrender.com/users/users/veterinarians');
      if (!res.ok) throw new Error('Failed to fetch veterinarians');

      const data: ApiResponse = await res.json();
      if (!data.success) throw new Error(data.message);

      const vets = data.data.veterinarians;
      setVeterinarians(vets);
      setFilteredVeterinarians(vets);

      // ✅ Fetch ratings for each vet
      vets.forEach((vet) => fetchVetRatings(vet.id));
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

      // ✅ Calculate average rating
      const avg = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length : undefined;

      // ✅ Determine if current user has rated
      const userHasRated = currentUserId ? ratings.some((r) => r.userId === currentUserId) : false;

      // ✅ Update vet's state to reflect rating info
      setVeterinarians((prev) =>
        prev.map((v) => (v.id === vetId ? { ...v, averageRating: avg, hasRated: userHasRated } : v))
      );
    } catch (err) {
      console.error('Error fetching ratings:', err);
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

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
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import { MoreVertical, Star, X, Search, Filter } from 'lucide-react';

interface VetRating {
  id: number;
  rating: number;
  comment?: string;
  createdAt: string;
  farmer: {
    id: number;
    name: string;
    email: string;
  };
}

interface Veterinarian {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive?: boolean;
  isVerified?: boolean;
  specialization?: string;
  availability?: string;
  avgRating?: number;
  ratings?: VetRating[];
}

export default function VeterinariansPage() {
  const [veterinarians, setVeterinarians] = useState<Veterinarian[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [selectedVet, setSelectedVet] = useState<Veterinarian | null>(null);
  const [showRatingsModal, setShowRatingsModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const baseUrl = 'https://veteritech.onrender.com';

  const fetchVeterinarians = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('⚠️ You must be logged in as admin to view veterinarians.');
        setLoading(false);
        return;
      }
      
      // Fetch all users and filter veterinarians
      const response = await fetch(`${baseUrl}/users/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to fetch veterinarians');
      }
      
      const allUsers = result.data.users || result.data;
      const vets = allUsers.filter((user: any) => user.role === 'veterinarian');
      
      // Fetch ratings for each veterinarian
      const vetsWithRatings = await Promise.all(
        vets.map(async (vet: Veterinarian) => {
          try {
            const ratingsResponse = await fetch(`${baseUrl}/vets/${vet.id}/ratings`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            const ratingsResult = await ratingsResponse.json();
            
            const avgResponse = await fetch(`${baseUrl}/vets/${vet.id}/ratings/average`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            const avgResult = await avgResponse.json();
            
            return {
              ...vet,
              ratings: ratingsResult.success ? ratingsResult.ratings : [],
              avgRating: avgResult.success ? avgResult.avgRating : 0,
            };
          } catch (err) {
            return {
              ...vet,
              ratings: [],
              avgRating: 0,
            };
          }
        })
      );
      
      setVeterinarians(vetsWithRatings);
    } catch (err: any) {
      setError(err.message || '❌ Failed to load veterinarians.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVeterinarians();
  }, []);

  const openRatingsModal = (vet: Veterinarian) => {
    setSelectedVet(vet);
    setShowRatingsModal(true);
  };

  const filteredVeterinarians = veterinarians.filter(vet => {
    const matchesSearch = vet.name.toLowerCase().includes(search.toLowerCase()) ||
                         vet.email.toLowerCase().includes(search.toLowerCase()) ||
                         (vet.specialization && vet.specialization.toLowerCase().includes(search.toLowerCase()));
    
    const matchesRating = ratingFilter === 'all' || 
                         (ratingFilter === '5' && (vet.avgRating || 0) >= 5) ||
                         (ratingFilter === '4' && (vet.avgRating || 0) >= 4 && (vet.avgRating || 0) < 5) ||
                         (ratingFilter === '3' && (vet.avgRating || 0) >= 3 && (vet.avgRating || 0) < 4) ||
                         (ratingFilter === '2' && (vet.avgRating || 0) >= 2 && (vet.avgRating || 0) < 3) ||
                         (ratingFilter === '1' && (vet.avgRating || 0) >= 1 && (vet.avgRating || 0) < 2) ||
                         (ratingFilter === '0' && (vet.avgRating || 0) === 0);
    
    return matchesSearch && matchesRating;
  });

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={`${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col w-full">
        {/* Top Navbar */}
        <div className="bg-white shadow px-4 lg:px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <h2 className="text-xl lg:text-2xl font-bold text-green-900 pl-8 lg:pl-0">Veterinarians</h2>
          
          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 w-full lg:w-auto">
            {/* Search and Filter Row */}
            <div className="flex gap-2 w-full lg:w-auto">
              {/* Search Bar */}
              <div className="relative flex-1 lg:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by name, email, or specialization..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full lg:w-80 pl-10 pr-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700"
                />
              </div>
              
              {/* Filter Toggle for Mobile */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
              >
                <Filter size={16} />
                Filters
              </button>
            </div>
            
            {/* Rating Filter */}
            <select
              value={ratingFilter}
              onChange={e => setRatingFilter(e.target.value)}
              className={`px-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700 ${
                showFilters ? 'block' : 'hidden lg:block'
              }`}
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4+ Stars</option>
              <option value="3">3+ Stars</option>
              <option value="2">2+ Stars</option>
              <option value="1">1+ Stars</option>
              <option value="0">No Ratings</option>
            </select>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 lg:p-6 overflow-y-auto flex-1">
          <div className="bg-white p-4 lg:p-6 rounded-lg">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                <span className="ml-3 text-gray-600">Loading veterinarians...</span>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-600 font-medium">{error}</p>
              </div>
            ) : filteredVeterinarians.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">No veterinarians found.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                {filteredVeterinarians.map((vet) => (
                  <div
                    key={vet.id}
                    className="bg-white rounded-xl hover:shadow-lg transition-all duration-200 border border-gray-200 p-4 lg:p-5 flex flex-col"
                  >
                    <div className="mb-2 text-xs text-gray-400">ID: {vet.id}</div>
                    <div className="font-bold text-green-900 text-lg mb-1">{vet.name}</div>
                    <div className="text-gray-700 mb-1 break-all text-sm">{vet.email}</div>
                    {vet.specialization && (
                      <div className="text-sm mb-1">
                        <span className="font-medium">Specialization:</span> {vet.specialization}
                      </div>
                    )}
                    {vet.availability && (
                      <div className="text-sm mb-1">
                        <span className="font-medium">Availability:</span> {vet.availability}
                      </div>
                    )}
                    <div className="text-sm mb-1">
                      <span className="font-medium">Active:</span> 
                      <span className={vet.isActive ? 'text-green-600' : 'text-red-600'}>
                        {vet.isActive ? ' Yes' : ' No'}
                      </span>
                    </div>
                    <div className="text-sm mb-1">
                      <span className="font-medium">Verified:</span> 
                      <span className={vet.isVerified ? 'text-green-600' : 'text-red-600'}>
                        {vet.isVerified ? ' Yes' : ' No'}
                      </span>
                    </div>
                    
                    {/* Rating Section */}
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {renderStars(Math.round(vet.avgRating || 0))}
                          <span className="text-sm font-medium">
                            {vet.avgRating ? vet.avgRating.toFixed(1) : '0.0'}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          ({vet.ratings?.length || 0} reviews)
                        </span>
                      </div>
                      {vet.ratings && vet.ratings.length > 0 && (
                        <button
                          onClick={() => openRatingsModal(vet)}
                          className="text-xs text-green-600 hover:text-green-800 underline"
                        >
                          View all reviews
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Ratings Modal */}
        {showRatingsModal && selectedVet && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
            <div className="bg-white p-4 lg:p-6 rounded-xl shadow-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto relative">
              <button
                onClick={() => setShowRatingsModal(false)}
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 p-1"
              >
                <X size={20} />
              </button>
              <h3 className="text-lg lg:text-xl font-semibold mb-4 text-green-800 pr-8">
                Reviews for {selectedVet.name}
              </h3>
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  {renderStars(Math.round(selectedVet.avgRating || 0))}
                  <span className="text-lg font-medium">
                    {selectedVet.avgRating ? selectedVet.avgRating.toFixed(1) : '0.0'}
                  </span>
                  <span className="text-sm text-gray-500">
                    ({selectedVet.ratings?.length || 0} reviews)
                  </span>
                </div>
              </div>
              {selectedVet.ratings && selectedVet.ratings.length > 0 ? (
                <div className="space-y-4">
                  {selectedVet.ratings.map((rating) => (
                    <div key={rating.id} className="border rounded-lg p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          {renderStars(rating.rating)}
                          <span className="font-medium">{rating.farmer.name}</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(rating.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {rating.comment && (
                        <p className="text-gray-700 text-sm mt-2">{rating.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600">No reviews yet.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 
'use client';

import React, { useState, useEffect, FormEvent } from 'react';
import axios from 'axios';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { StarIcon as StarIconOutline } from '@heroicons/react/24/outline';

// --- INTERFACES ---
interface Report {
  id: number;
  jobTitle: string;
  animalTreated: string;
  ownerEmail: string;
  ownerLocation: string;
  diagnosis: string;
  treatmentDescription: string;
  vaccination: string;
  createdAt: string;
  veterinarian: {
    id: number; // CRITICAL: Your API must send the veterinarian's ID
    firstName: string;
    lastName: string;
  };
}

// --- CONSTANTS ---
const API_REPORTS_URL = 'https://veteritech.onrender.com/reports/myjobreports';
const API_RATINGS_URL = 'https://veteritech.onrender.com/vets/ratings';

// --- REUSABLE COMPONENTS ---

// Reusable Alert component for displaying fetching errors
const Alert = ({ message, type }: { message: string | null; type: 'error' }) => {
  if (!message) return null;
  return (
    <div className="bg-red-100 border-red-400 text-red-700 border px-4 py-3 rounded-md my-6" role="alert">
      <span>{message}</span>
    </div>
  );
};

// Reusable StarRating component for the modal
const StarRating = ({ rating, onRate }: { rating: number; onRate: (rate: number) => void; }) => {
  const [hoverRating, setHoverRating] = useState(0);
  return (
    <div className="flex items-center">
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIconSolid
          key={star}
          className={`h-8 w-8 cursor-pointer transition-colors ${
            (hoverRating || rating) >= star ? 'text-yellow-400' : 'text-gray-300'
          }`}
          onClick={() => onRate(star)}
          onMouseEnter={() => setHoverRating(star)}
          onMouseLeave={() => setHoverRating(0)}
          aria-label={`Rate ${star} star`}
        />
      ))}
    </div>
  );
};

// Reusable RatingModal component for submitting a rating
const RatingModal = ({
  isOpen,
  onClose,
  report,
  onRatingSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  report: Report | null;
  onRatingSuccess: (vetId: number) => void;
}) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setRating(0);
      setComment('');
      setError(null);
      setSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen || !report) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating from 1 to 5 stars.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const token = localStorage.getItem('authToken');

    try {
      await axios.post(
        API_RATINGS_URL,
        {
          veterinarianId: report.veterinarian.id,
          rating,
          comment,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      onRatingSuccess(report.veterinarian.id);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit rating. You may have already rated this vet.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4 transition-opacity">
      <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8 w-full max-w-md transform transition-all">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold text-gray-800">
            Rate Dr. {report.veterinarian.firstName} {report.veterinarian.lastName}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>

        {error && <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
            <StarRating rating={rating} onRate={setRating} />
          </div>
          <div>
            <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-1">
              Add a comment (optional)
            </label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600"
              placeholder="Share details of your experience..."
            />
          </div>
          <div className="flex justify-end gap-4 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="px-6 py-2 text-sm font-medium text-white bg-green-700 rounded-md hover:bg-green-800 disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? 'Submitting...' : 'Submit Rating'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- MAIN FARMER REPORTS PAGE COMPONENT ---
const FarmerReportsPage = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for rating modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReportForRating, setSelectedReportForRating] = useState<Report | null>(null);
  const [ratedVetIds, setRatedVetIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('Authentication error. Please log in again.');
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get<{ reports: Report[] }>(API_REPORTS_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const sortedReports = response.data.reports.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setReports(sortedReports);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch your reports.');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleOpenModal = (report: Report) => {
    setSelectedReportForRating(report);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedReportForRating(null);
  };

  const handleRatingSuccess = (vetId: number) => {
    setRatedVetIds(prev => new Set(prev).add(vetId));
    handleCloseModal();
  };

  return (
    <>
      <div className="min-h-screen bg-gray-100 pt-16 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-10">
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Your Medical Reports</h1>
            <p className="mt-2 text-lg text-gray-600">View all medical reports submitted for your animals.</p>
          </header>

          <Alert message={error} type="error" />

          <div>
            <h2 className="text-2xl font-semibold mb-6 text-gray-800">Received Reports</h2>
            {loading ? (
              <div className="text-center text-gray-600 py-8">Loading your reports...</div>
            ) : reports.length === 0 && !error ? (
              <div className="text-center text-gray-500 py-8 bg-white rounded-xl shadow-sm">
                You have not received any reports yet.
              </div>
            ) : (
              <div className="space-y-6">
                {reports.map((report) => {
                  const isVetRated = ratedVetIds.has(report.veterinarian.id);
                  return (
                    <div key={report.id} className="bg-white p-5 rounded-xl shadow-md border border-gray-200">
                      <div className="flex justify-between items-start flex-wrap gap-2">
                        <h3 className="text-lg font-bold text-gray-900">{report.jobTitle}</h3>
                        <p className="text-sm text-gray-500 flex-shrink-0">{new Date(report.createdAt).toLocaleDateString()}</p>
                      </div>
                      <dl className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                        <div className="pt-2">
                          <dt className="font-semibold text-gray-600">Animal Treated</dt>
                          <dd className="text-gray-800">{report.animalTreated}</dd>
                        </div>
                        {report.vaccination && report.vaccination !== 'N/A' && (
                           <div className="pt-2"><dt className="font-semibold text-gray-600">Vaccination</dt><dd className="text-gray-800">{report.vaccination}</dd></div>
                        )}
                        <div className="pt-2 md:col-span-2"><dt className="font-semibold text-gray-600">Diagnosis</dt><dd className="text-gray-800 whitespace-pre-wrap">{report.diagnosis}</dd></div>
                        <div className="pt-2 md:col-span-2"><dt className="font-semibold text-gray-600">Treatment</dt><dd className="text-gray-800 whitespace-pre-wrap">{report.treatmentDescription}</dd></div>
                      </dl>

                      <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            Dr. {report.veterinarian.firstName} {report.veterinarian.lastName}
                          </p>
                          <p className="text-xs text-gray-500">Veterinarian</p>
                        </div>
                        {isVetRated ? (
                          <span className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-green-700 bg-green-100">Rated</span>
                        ) : (
                          <button
                            onClick={() => handleOpenModal(report)}
                            className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md text-white bg-gray-700 hover:bg-gray-800 transition-colors"
                          >
                            <StarIconOutline className="h-4 w-4" />
                            Rate Veterinarian
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      
      <RatingModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        report={selectedReportForRating}
        onRatingSuccess={handleRatingSuccess}
      />
    </>
  );
};

export default FarmerReportsPage;

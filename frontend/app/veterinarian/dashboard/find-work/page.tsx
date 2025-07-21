'use client';

import React, { useState, useEffect } from 'react';
import ChatModal from '@/app/components/ChatModal';
import { useAuth } from '@/app/context/AuthContext';

interface PostedBy {
  id: number;
  name: string;
  email: string;
}

interface Job {
  id: number;
  createdAt: string;
  title: string;
  description: string;
  location: string;
  contact: string;
  animal: string;
  postedBy: PostedBy;
}

const FindWorkPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [animalTypes, setAnimalTypes] = useState<string[]>([]);

  const [filters, setFilters] = useState({
    location: '',
    animal: '', // Filter by animal
  });
interface JobsApiResponse {
  success: boolean;
  jobs: Job[];
}
  // Fetch jobs from API
  useEffect(() => {
 async function fetchJobs() {
  setLoading(true);
  setError(null);
  try {
    const res = await fetch('https://veteritech.onrender.com/jobs/jobs');
    if (!res.ok) throw new Error('Failed to fetch jobs');

    const data: JobsApiResponse = await res.json();

    setJobs(data.jobs);

    const uniqueAnimals: string[] = Array.from(
      new Set(data.jobs.map((job) => job.animal.toLowerCase()))
    );
    setAnimalTypes(uniqueAnimals);
  } catch (err: any) {
    setError(err.message || 'Unknown error');
  } finally {
    setLoading(false);
  }
}

    fetchJobs();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesLocation = filters.location
      ? job.location.toLowerCase().includes(filters.location.toLowerCase())
      : true;

    const matchesAnimal = filters.animal
      ? job.animal.toLowerCase() === filters.animal.toLowerCase()
      : true;

    return matchesLocation && matchesAnimal;
  });

  const { user: currentUser } = useAuth();
  const [showChatModal, setShowChatModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 bg-gray-50 min-h-screen">
      {/* Sidebar Filters */}
      <aside className="lg:w-1/4 bg-white p-4 rounded-lg shadow">
        <h2 className="text-lg font-bold mb-4">Filter Jobs</h2>

        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input
            type="text"
            name="location"
            value={filters.location}
            onChange={handleChange}
            placeholder="Enter location"
            className="w-full px-3 py-2 border rounded-md focus:ring-green-600"
          />
        </div>

        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Animal Type</label>
          <select
            name="animal"
            value={filters.animal}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded-md focus:ring-green-600"
          >
            <option value="">All Animals</option>
            {animalTypes.map((animal, index) => (
              <option key={index} value={animal}>
                {animal.charAt(0).toUpperCase() + animal.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => setFilters({ location: '', animal: '' })}
          className="w-full mt-2 bg-gray-200 text-gray-700 py-2 rounded hover:bg-gray-300"
        >
          Clear Filters
        </button>
      </aside>

      {/* Job Listings */}
      <main className="flex-1">
        <h1 className="text-2xl font-bold mb-4">Available Jobs</h1>

        {loading && <p>Loading jobs...</p>}
        {error && <p className="text-red-600">Error: {error}</p>}

        {!loading && !error && filteredJobs.length === 0 && (
          <p className="text-gray-600">No jobs match your filters.</p>
        )}

        {!loading &&
          !error &&
          filteredJobs.map((job) => (
            <div key={job.id} className="bg-white border p-4 rounded-lg mb-4 shadow-sm">
              <h2 className="text-xl font-semibold">{job.title}</h2>
              <p className="text-gray-600 mb-2">{job.description}</p>
              <p className="text-sm text-gray-500">
                <strong>Location:</strong> {job.location}
              </p>
              <p className="text-sm text-gray-500">
                <strong>Animal:</strong> {job.animal}
              </p>
              <p className="text-sm text-gray-500">
                <strong>Contact:</strong> {job.contact}
              </p>
              <p className="text-sm text-gray-500">
                <strong>Posted By:</strong> {job.postedBy.name} ({job.postedBy.email})
              </p>
              <p className="text-sm text-gray-400 italic text-right">
                Posted on: {new Date(job.createdAt).toLocaleDateString()}
              </p>
              <button
                className="mt-3 px-4 py-2 bg-green-700 text-white rounded hover:bg-green-800"
                onClick={() => {
                  setSelectedJob(job);
                  setShowChatModal(true);
                }}
              >
                Apply
              </button>
            </div>
          ))}
      </main>
      {showChatModal && selectedJob && currentUser && (
        <ChatModal
          farmer={selectedJob.postedBy}
          veterinarian={currentUser}
          onClose={() => setShowChatModal(false)}
        />
      )}
    </div>
  );
};

export default FindWorkPage;

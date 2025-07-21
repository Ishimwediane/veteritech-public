"use client";

import React, { useState, useEffect } from 'react';
import ChatModal from '@/app/components/ChatModal';
import { useAuth } from '@/app/context/AuthContext';

// --- Interface Definitions ---
interface PostedBy { id: number; name: string; email: string; }
interface Job { id: number; createdAt: string; title: string; description: string; location: string; contact: string; animal: string; postedBy: PostedBy; }
interface JobsApiResponse { success: boolean; jobs: Job[]; }

const FindWorkPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [animalTypes, setAnimalTypes] = useState<string[]>([]);
  const [filters, setFilters] = useState({ location: '', animal: '' });
  const [menuOpenForJobId, setMenuOpenForJobId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState<number | null>(null);

  useEffect(() => {
    async function fetchJobs() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('https://veteritech.onrender.com/jobs/jobs');
        if (!res.ok) throw new Error('Failed to fetch jobs');
        const data: JobsApiResponse = await res.json();
        setJobs(data.jobs);
        const uniqueAnimals = Array.from(new Set(data.jobs.map((job) => job.animal.toLowerCase())));
        setAnimalTypes(uniqueAnimals);
      } catch (err: any) {
        setError(err.message || 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    }
    fetchJobs();
  }, []);

  // --- CORRECTED FUNCTION: Saves ONLY to localStorage ---
  const handleSaveJob = (jobToSave: Job) => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      alert('You must be logged in to save a job.');
      return;
    }
    setIsSaving(jobToSave.id);
    setMenuOpenForJobId(null);

    try {
      const localSavedJobs: Job[] = JSON.parse(localStorage.getItem('savedJobs') || '[]');
      const isAlreadySaved = localSavedJobs.some(job => job.id === jobToSave.id);
      
      if (isAlreadySaved) {
        alert('You have already saved this job.');
      } else {
        const updatedSavedJobs = [...localSavedJobs, jobToSave];
        localStorage.setItem('savedJobs', JSON.stringify(updatedSavedJobs));
        alert('Job saved successfully!');
      }
    } catch (err: any) {
      console.error("Error saving job to localStorage:", err);
      alert('An error occurred while saving the job to your browser.');
    } finally {
      setTimeout(() => setIsSaving(null), 500); // Reset after a brief delay
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };
  const filteredJobs = jobs.filter((job) => {
    const matchesLocation = filters.location ? job.location.toLowerCase().includes(filters.location.toLowerCase()) : true;
    const matchesAnimal = filters.animal ? job.animal.toLowerCase() === filters.animal.toLowerCase() : true;
    return matchesLocation && matchesAnimal;
  });
  const { user: currentUser } = useAuth();
  const [showChatModal, setShowChatModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 bg-gray-50 min-h-screen">
      <aside className="lg:w-1/4 bg-white p-4 rounded-lg shadow h-fit">
        <h2 className="text-lg font-bold mb-4">Filter Jobs</h2>
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input type="text" name="location" value={filters.location} onChange={handleChange} placeholder="Enter location" className="w-full px-3 py-2 border rounded-md focus:ring-green-600"/>
        </div>
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Animal Type</label>
          <select name="animal" value={filters.animal} onChange={handleChange} className="w-full px-3 py-2 border rounded-md focus:ring-green-600">
            <option value="">All Animals</option>
            {animalTypes.map((animal, index) => (
              <option key={index} value={animal}>{animal.charAt(0).toUpperCase() + animal.slice(1)}</option>
            ))}
          </select>
        </div>
        <button onClick={() => setFilters({ location: '', animal: '' })} className="w-full mt-2 bg-gray-200 text-gray-700 py-2 rounded hover:bg-gray-300">Clear Filters</button>
      </aside>

      <main className="flex-1">
        <h1 className="text-2xl font-bold mb-4">Available Jobs</h1>
        {loading && <p>Loading jobs...</p>}
        {error && <p className="text-red-600">Error: {error}</p>}
        {!loading && !error && filteredJobs.length === 0 && (<p className="text-gray-600">No jobs match your filters.</p>)}
        {!loading && !error && filteredJobs.map((job) => (
          <div key={job.id} className="bg-white border p-4 rounded-lg mb-4 shadow-sm">
            <h2 className="text-xl font-semibold">{job.title}</h2>
            <p className="text-gray-600 mb-2">{job.description}</p>
            <p className="text-sm text-gray-500"><strong>Location:</strong> {job.location}</p>
            <p className="text-sm text-gray-500"><strong>Animal:</strong> {job.animal}</p>
            <p className="text-sm text-gray-500"><strong>Contact:</strong> {job.contact}</p>
            <p className="text-sm text-gray-500"><strong>Posted By:</strong> {job.postedBy.name} ({job.postedBy.email})</p>
            <div className="flex justify-between items-center mt-3">
              <p className="text-sm text-gray-400 italic">Posted on: {new Date(job.createdAt).toLocaleDateString()}</p>
              <div className="flex items-center gap-2">
                <button className="px-4 py-2 bg-green-700 text-white rounded hover:bg-green-800" onClick={() => { setSelectedJob(job); setShowChatModal(true); }}>Apply</button>
                <div className="relative">
                  <button onClick={() => setMenuOpenForJobId(menuOpenForJobId === job.id ? null : job.id)} className="p-2 rounded-full hover:bg-gray-200">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" /></svg>
                  </button>
                  {menuOpenForJobId === job.id && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border">
                      <button onClick={() => handleSaveJob(job)} disabled={isSaving === job.id} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50">
                        {isSaving === job.id ? 'Saving...' : 'Save Job'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </main>
      {showChatModal && selectedJob && currentUser && (<ChatModal farmer={selectedJob.postedBy} veterinarian={currentUser} onClose={() => setShowChatModal(false)} />)}
    </div>
  );
};

export default FindWorkPage;
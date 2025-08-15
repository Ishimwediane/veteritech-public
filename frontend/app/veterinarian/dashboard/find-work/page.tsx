"use client";

import React, { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import ChatModal from '@/app/components/ChatModal';
import { useAuth, User } from '@/app/context/AuthContext'; // Ensure User is exported
import { 
  MapPinIcon, 
  TagIcon, 
  PhoneIcon, 
  UserCircleIcon, 
  CalendarDaysIcon, 
  EllipsisVerticalIcon,
  InformationCircleIcon 
} from '@heroicons/react/24/outline';

// --- TYPE DEFINITIONS ---
interface PostedBy {
  id: string;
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

interface JobsApiResponse {
  success: boolean;
  jobs: Job[];
}

// --- UI COMPONENTS ---
const LoadingSpinner: React.FC = () => (
  <div className="flex justify-center items-center p-10">
    <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

// --- MAIN PAGE COMPONENT ---
const FindWorkPage: React.FC = () => {
  // State hooks
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [animalTypes, setAnimalTypes] = useState<string[]>([]);
  const [filters, setFilters] = useState({ location: '', animal: '' });
  const [menuOpenForJobId, setMenuOpenForJobId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState<number | null>(null);

  // Auth and Modal state
  const { user: currentUser } = useAuth();
  const [showChatModal, setShowChatModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // Effect to fetch all available jobs on component load
  useEffect(() => {
    async function fetchJobs() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('https://veteritech.onrender.com/jobs/pendingjobs');
        if (!res.ok) {
          // On failure, show graceful empty state instead of throwing
          setJobs([]);
          setAnimalTypes([]);
          return;
        }
        const data: any = await res.json();
        const jobsArray = Array.isArray(data.jobs) 
          ? data.jobs 
          : Array.isArray(data.data?.jobs) 
            ? data.data.jobs 
            : [];

        // Cast jobsArray to Job[]
        const jobsTyped = jobsArray as Job[];
        setJobs(jobsTyped);

        // Extract unique animals as strings
        const uniqueAnimals: string[] = Array.from(
          new Set(jobsTyped.map(job => (job.animal || '').toLowerCase()))
        );
        setAnimalTypes(uniqueAnimals);
      } catch (err: any) {
        setJobs([]);
        setAnimalTypes([]);
      } finally {
        setLoading(false);
      }
    }
    fetchJobs();
  }, []);

  const handleSaveJob = async (jobToSave: Job) => {
    if (!currentUser) {
      toast.error('You must be logged in to save a job.');
      setMenuOpenForJobId(null);
      return;
    }

    setIsSaving(jobToSave.id);
    setMenuOpenForJobId(null); 

    try {
      const token = localStorage.getItem('authToken'); 
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }

      const response = await fetch(`https://veteritech.onrender.com/jobs/jobs/${jobToSave.id}/save`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to save the job.');
      }
      
      toast.success(result.message || 'Job saved successfully!');

    } catch (err: any) {
      console.error("Error saving job:", err);
      if (err.message.toLowerCase().includes('already saved')) {
        toast(err.message, { icon: <InformationCircleIcon className="w-6 h-6 text-blue-500" /> });
      } else {
        toast.error(err.message);
      }
    } finally {
      setIsSaving(null);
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

  const handleApplyClick = (job: Job) => {
    if (!currentUser) {
      toast.error('Please log in to apply for a job.');
      return;
    }
    setSelectedJob(job);
    setShowChatModal(true);
  };
  
  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />

      <div className="flex flex-col lg:flex-row gap-8 p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen font-sans">
        
        <aside className="lg:w-1/4 xl:w-1/5 bg-white p-6 rounded-xl shadow-md h-fit">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Filter Jobs</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input type="text" id="location" name="location" value={filters.location} onChange={handleChange} placeholder="e.g., Nairobi" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-transparent transition"/>
            </div>
            <div>
              <label htmlFor="animal" className="block text-sm font-medium text-gray-700 mb-1">Animal Type</label>
              <select id="animal" name="animal" value={filters.animal} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-transparent transition">
                <option value="">All Animals</option>
                {animalTypes.map((animal, index) => (
                  <option key={index} value={animal}>{animal.charAt(0).toUpperCase() + animal.slice(1)}</option>
                ))}
              </select>
            </div>
            <button onClick={() => setFilters({ location: '', animal: '' })} className="w-full mt-4 text-sm bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors">Clear Filters</button>
          </div>
        </aside>

        <main className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Available Jobs</h1>

          {loading && <LoadingSpinner />}
          {!loading && filteredJobs.length === 0 && (
            <div className="text-center py-10 px-4 bg-white rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-700">No Jobs Found</h3>
              <p className="text-gray-500 mt-2">Try broadening your search or clearing the filters.</p>
            </div>
          )}
          {!loading && filteredJobs.length > 0 && (
            <div className="space-y-6">
            {filteredJobs.map((job) => (
              <div key={job.id} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 flex flex-col">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800">{job.title}</h3>
                    <p className="text-sm font-semibold text-green-700 mt-1">Posted by: {job.postedBy.name}</p>
                  </div>
                  <div className="relative ml-4">
                    <button onClick={() => setMenuOpenForJobId(menuOpenForJobId === job.id ? null : job.id)} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600" aria-haspopup="true" aria-expanded={menuOpenForJobId === job.id}>
                      <EllipsisVerticalIcon className="h-6 w-6" />
                    </button>
                    {menuOpenForJobId === job.id && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-20 border border-gray-200" onMouseLeave={() => setMenuOpenForJobId(null)}>
                        <button onClick={() => handleSaveJob(job)} disabled={isSaving === job.id} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed">
                          {isSaving === job.id ? 'Saving...' : 'Save Job'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-gray-600 my-4 text-base">{job.description}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mt-auto text-sm text-gray-700">
                  <div className="flex items-center gap-2"><MapPinIcon className="h-5 w-5 text-gray-400" /><span>{job.location}</span></div>
                  <div className="flex items-center gap-2"><TagIcon className="h-5 w-5 text-gray-400" /><span className="capitalize">{job.animal}</span></div>
                  <div className="flex items-center gap-2"><PhoneIcon className="h-5 w-5 text-gray-400" /><span>{job.contact}</span></div>
                  <div className="flex items-center gap-2"><UserCircleIcon className="h-5 w-5 text-gray-400" /><span>{job.postedBy.email}</span></div>
                </div>
                
                <div className="flex justify-between items-center mt-6">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <CalendarDaysIcon className="h-4 w-4" />
                    <em>Posted on: {new Date(job.createdAt).toLocaleDateString()}</em>
                  </div>
                  <button className="px-5 py-2 bg-green-700 text-white font-semibold rounded-lg hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-700 transition-colors" onClick={() => handleApplyClick(job)}>
                    Apply
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}
        </main>
        
        {showChatModal && selectedJob && currentUser && (
          <ChatModal farmer={selectedJob.postedBy} veterinarian={currentUser} onClose={() => setShowChatModal(false)} />
        )}
      </div>
    </>
  );
};

export default FindWorkPage;

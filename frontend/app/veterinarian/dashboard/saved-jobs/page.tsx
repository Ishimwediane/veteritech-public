"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';
import { useAuth } from '@/app/context/AuthContext';
import { 
  BookmarkSlashIcon, 
  MapPinIcon, 
  UserCircleIcon, 
  ExclamationTriangleIcon,
  ArchiveBoxXMarkIcon
} from '@heroicons/react/24/outline';

// --- TYPE DEFINITIONS (Matching your Postman response) ---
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

interface SavedJobsApiResponse {
  success: boolean;
  jobs: Job[]; 
  message?: string;
}

const API_BASE_URL = 'https://veteritech.onrender.com';

const LoadingSpinner = () => (
  <div className="flex justify-center items-center p-10">
    <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" role="dialog" aria-modal="true">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full m-4">
        <div className="flex items-start">
          <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
            <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
          </div>
          <div className="ml-4 text-left">
            <h3 className="text-lg font-medium text-gray-900">{title}</h3>
            <p className="text-sm text-gray-500 mt-2">{message}</p>
          </div>
        </div>
        <div className="mt-5 sm:flex sm:flex-row-reverse sm:mt-4">
          <button onClick={onConfirm} className="w-full sm:w-auto px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3">Confirm</button>
          <button onClick={onClose} className="mt-3 w-full sm:mt-0 sm:w-auto px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Cancel</button>
        </div>
      </div>
    </div>
  );
};


const SavedJobsPage: React.FC = () => {
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [jobToRemove, setJobToRemove] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user: currentUser } = useAuth();

useEffect(() => {
  const fetchSavedJobs = async () => {
    setLoading(true);
    setError(null);

    const token = localStorage.getItem('authToken');
    if (!token) {
      setLoading(false);
      setSavedJobs([]);
      return;
    }

    try {
      const { data } = await axios.get<SavedJobsApiResponse>(
        `${API_BASE_URL}/jobs/mysavedjob`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (data.success && data.jobs) {
        setSavedJobs(data.jobs);
      } else {
        setError('Could not find saved jobs in the server response.');
        setSavedJobs([]);
      }
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to load your saved jobs.';
      setError(message);
      if (err.response?.status !== 404) {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  fetchSavedJobs();
}, []);

  const confirmRemoveJob = async () => {
    if (!jobToRemove || !currentUser?.token) return;

    try {
      await axios.delete(`${API_BASE_URL}/jobs/jobs/${jobToRemove.id}/save`, {
        headers: { Authorization: `Bearer ${currentUser.token}` },
      });
      setSavedJobs(currentJobs => currentJobs.filter(job => job.id !== jobToRemove.id));
      toast.success(`Removed "${jobToRemove.title}" from saved jobs.`);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to remove job.';
      toast.error(message);
    } finally {
      setJobToRemove(null);
    }
  };

  return (
    <>
      <Toaster position="top-right" />
      <div className="min-h-screen bg-slate-50 p-6 max-w-4xl mx-auto font-sans">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Saved Jobs</h1>
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center p-10 bg-red-50 text-red-700 rounded-lg">{error}</div>
        ) : savedJobs.length === 0 ? (
          <div className="text-center p-16 bg-white rounded-xl shadow-md">
            <ArchiveBoxXMarkIcon className="mx-auto h-16 w-16 text-gray-300" />
            <h3 className="mt-4 text-xl font-semibold text-gray-800">No Saved Jobs Yet</h3>
            <p className="mt-2 text-gray-500">Your saved jobs will appear here.</p>
            <Link href="/find-work" className="inline-block mt-6 px-5 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800">
              Find Work
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {savedJobs.map(job => (
              <div key={job.id} className="bg-white p-5 rounded-xl shadow-md hover:shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">{job.title}</h2>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1.5"><MapPinIcon className="h-4 w-4 text-gray-400" />{job.location}</span>
                    <span className="flex items-center gap-1.5"><UserCircleIcon className="h-4 w-4 text-gray-400" />{job.postedBy.name}</span>
                  </div>
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-4 flex-shrink-0">
                  <button onClick={() => setJobToRemove(job)} title="Remove Saved Job" className="flex items-center gap-2 text-sm text-red-600 font-semibold px-4 py-2 rounded-lg hover:bg-red-50 hover:text-red-700 transition-colors duration-200">
                    <BookmarkSlashIcon className="h-5 w-5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!jobToRemove}
        onClose={() => setJobToRemove(null)}
        onConfirm={confirmRemoveJob}
        title="Remove Saved Job"
        message={`Are you sure you want to remove "${jobToRemove?.title}" from your saved jobs?`}
      />
    </>
  );
};

export default SavedJobsPage;
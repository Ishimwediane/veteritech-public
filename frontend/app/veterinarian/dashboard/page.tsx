'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth, User as AuthUser } from '../../context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';
import { FiMapPin, FiUser, FiTrash2, FiSearch, FiBriefcase } from 'react-icons/fi';

interface PostedBy {
  id: number;
  name: string;
  email: string;
}

interface Job {
  id: number;
  title: string;
  location: string;
  description: string;
  animal: string;
  postedBy: PostedBy;
}

interface CurrentUser extends AuthUser {
  address?: string;
  specialization?: string[];
}

const API_BASE_URL = 'https://veteritech.onrender.com';

const LoadingSpinner = () => (
  <div className="flex justify-center items-center p-10">
    <div className="w-10 h-10 border-4 border-green-700 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

const EmptyState = ({ message, details }: { message: string; details: string }) => (
  <div className="text-center p-16 bg-white border border-gray-200 rounded-xl shadow-sm">
    <FiBriefcase className="mx-auto h-16 w-16 text-gray-300" />
    <h3 className="mt-4 text-xl font-semibold text-gray-800">{message}</h3>
    <p className="mt-2 text-gray-500">{details}</p>
  </div>
);

const tabs = [
  { name: 'Best Matches' },
  { name: 'Saved Jobs' },
  { name: 'Assigned Jobs' }, // ✅ Added Assigned Jobs tab
];

const DashboardHome: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Best Matches');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const { user: currentUser } = useAuth();

  useEffect(() => {
    const typedCurrentUser = currentUser as CurrentUser | null;

    const fetchJobs = async () => {
      if (!typedCurrentUser?.token) {
        setLoading(false);
        setJobs([]);
        return;
      }

      setLoading(true);
      setJobs([]);
      const token = typedCurrentUser.token;

      try {
        if (activeTab === 'Best Matches') {
          const response = await axios.get(`${API_BASE_URL}/jobs/pendingjobs`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const allPendingJobs = response.data.jobs || [];
          let matchedJobs = allPendingJobs;

          if (typedCurrentUser.address) {
            const userAddress = typedCurrentUser.address.toLowerCase().trim();
            matchedJobs = allPendingJobs.filter((job: any) =>
              (job.location || '').toLowerCase().trim() === userAddress
            );
          }
          setJobs(matchedJobs);

        } else if (activeTab === 'Saved Jobs') {
          const response = await axios.get(`${API_BASE_URL}/jobs/mysavedjob`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setJobs(response.data.jobs || []);

        } else if (activeTab === 'Assigned Jobs') {
          // ✅ Fetch assigned jobs
          const response = await axios.get(`${API_BASE_URL}/jobs/myassignedjobs`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setJobs(response.data.jobs || []);
        }
      } catch (error: any) {
        console.error('Failed to fetch jobs:', error);
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [activeTab, currentUser]);

  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const removeSavedJob = async (jobId: number) => {
    if (!currentUser?.token) return toast.error('Authentication error.');

    const originalJobs = [...jobs];
    setJobs(jobs.filter((job) => job.id !== jobId));

    try {
      await axios.delete(`${API_BASE_URL}/jobs/${jobId}/save`, {
        headers: { Authorization: `Bearer ${currentUser.token}` },
      });
      toast.success('Job removed from saved.');
    } catch (error) {
      toast.error('Failed to remove job. Reverting.');
      setJobs(originalJobs);
    }
  };

  return (
    <>
      <Toaster position="top-right" />
      <div className="min-h-screen bg-gray-50">
        <main className="pt-20 max-w-7xl mx-auto px-6 py-8">
          {/* Tabs */}
          <div className="mb-8 border-b border-gray-200">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.name}
                  onClick={() => setActiveTab(tab.name)}
                  className={
                    (activeTab === tab.name
                      ? 'border-green-800 text-green-800'
                      : 'border-transparent text-gray-500  hover:text-green-800 hover:border-gray-400') +
                    ' whitespace-nowrap py-4 px-1 border-b-2 font-medium text-lg focus:outline-none transition-colors'
                  }
                >
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Search */}
          <div className="mb-8">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by job title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-2/3 pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-green-800 focus:border-green-800 text-lg"
              />
            </div>
          </div>

          {/* Job list */}
          <div className="space-y-6">
            {loading ? (
              <LoadingSpinner />
            ) : filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex justify-between items-start gap-4"
                >
                  <div className="flex-grow">
                    <p className="font-bold text-xl text-gray-800 hover:text-green-800 cursor-pointer">
                      {job.title}
                    </p>
                    <p className="mt-2 text-gray-600 line-clamp-2">{job.description}</p>
                    <div className="mt-4 flex items-center gap-6 text-sm text-gray-500">
                      <span className="flex items-center gap-1.5">
                        <FiMapPin /> {job.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <FiUser /> {job.postedBy.name}
                      </span>
                    </div>
                  </div>

                  {activeTab === 'Saved Jobs' && (
                    <button
                      className="flex-shrink-0 text-red-600 hover:text-red-700 font-semibold px-3 py-1 rounded-md hover:bg-red-50 transition-colors"
                      onClick={() => removeSavedJob(job.id)}
                      title="Remove Saved Job"
                    >
                      <FiTrash2 className="inline-block mr-1" />
                      Remove
                    </button>
                  )}
                </div>
              ))
            ) : (
              <EmptyState
                message={
                  activeTab === 'Saved Jobs'
                    ? 'You have no saved jobs'
                    : activeTab === 'Assigned Jobs'
                    ? 'No assigned jobs yet'
                    : 'No jobs available'
                }
                details={
                  activeTab === 'Saved Jobs'
                    ? 'Jobs you save will appear here.'
                    : activeTab === 'Assigned Jobs'
                    ? 'Jobs assigned to you will appear here.'
                    : 'Please check back later.'
                }
              />
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default DashboardHome;

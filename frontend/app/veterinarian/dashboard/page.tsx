'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';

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

interface User {
  id: number;
  name: string;
  email: string;
  location: string;
  specialization: string;
}

const tabs = [
  { name: 'Best Matches' },
  // { name: 'Most Recent' },
  { name: 'Saved Jobs' },
];

const DashboardHome: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Best Matches');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Simulate user data (replace with real data fetch)
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Fetch user data from localStorage or API
    const fetchUser = () => {
      try {
        const userData = localStorage.getItem('currentUser');
        if (userData) {
          setCurrentUser(JSON.parse(userData));
        }
      } catch (error) {
        console.error('Failed to get user data', error);
      }
    };

    fetchUser();
  }, []);

  // Fetch jobs based on active tab
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);

      if (activeTab === 'Saved Jobs') {
        try {
          const localData = localStorage.getItem('savedJobs');
          if (localData) {
            setJobs(JSON.parse(localData));
          } else {
            setJobs([]);
          }
        } catch (error) {
          console.error('Failed to parse saved jobs from localStorage', error);
          setJobs([]);
        }
      } else {
        try {
          const response = await axios.get('/api/jobs'); // Replace with your API endpoint
          let allJobs: Job[] = response.data;

          if (activeTab === 'Best Matches' && currentUser) {
            // Filter jobs matching user location or specialization
            allJobs = allJobs.filter(
              (job) =>
                job.location.toLowerCase().includes(currentUser.location.toLowerCase()) ||
                job.animal.toLowerCase().includes(currentUser.specialization.toLowerCase())
            );
          }

          setJobs(allJobs);
        } catch (error) {
          console.error('Failed to fetch jobs from API', error);
          setJobs([]);
        }
      }

      setLoading(false);
    };

    fetchJobs();
  }, [activeTab, currentUser]);

  // Filter jobs by search term
  useEffect(() => {
    const filtered = jobs.filter(
      (job) =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredJobs(filtered);
  }, [jobs, searchTerm]);

  // Remove saved job
  const removeSavedJob = (jobId: number) => {
    const updatedJobs = jobs.filter((job) => job.id !== jobId);
    setJobs(updatedJobs);
    localStorage.setItem('savedJobs', JSON.stringify(updatedJobs));
  };

  return (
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
                    ? 'border-[#006838] text-[#006838]'
                    : 'border-transparent text-gray-500 hover:text-[#006838] hover:border-[#006838]') +
                  ' whitespace-nowrap py-4 px-1 border-b-2 font-medium text-lg focus:outline-none'
                }
                aria-current={activeTab === tab.name ? 'page' : undefined}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Search Bar */}
        {activeTab !== 'Saved Jobs' && (
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center gap-4">
            <input
              type="text"
              placeholder="Search for jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-1/2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-[#006838] focus:border-[#006838] text-lg"
            />
          </div>
        )}

        {/* Job Listings */}
        <div className="space-y-6">
          {loading ? (
            <div className="text-center text-gray-500">Loading...</div>
          ) : filteredJobs.length > 0 ? (
            filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white p-4 rounded-md shadow-sm border border-gray-200 flex justify-between items-center"
              >
                <div>
                  <p className="font-semibold text-lg text-gray-800">{job.title}</p>
                  <p className="text-sm text-gray-600">{job.description}</p>
                  <p className="text-sm text-gray-600">
                    <strong>Location:</strong> {job.location}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Posted by:</strong> {job.postedBy.name}
                  </p>
                </div>
                {activeTab === 'Saved Jobs' && (
                  <button
                    className="text-red-600 hover:text-red-700 font-semibold px-3 py-1 rounded-md hover:bg-red-50 transition-colors"
                    onClick={() => removeSavedJob(job.id)}
                    title="Remove Saved Job"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500 text-lg">
              {activeTab === 'Saved Jobs'
                ? 'You have no saved jobs.'
                : 'No jobs found.'}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardHome;

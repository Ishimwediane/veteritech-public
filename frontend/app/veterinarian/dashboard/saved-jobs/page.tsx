"use client";

import React, { useState, useEffect } from 'react';

// --- Interface Definitions to match the stored data ---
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

const SavedJobsPage: React.FC = () => {
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);

  // On page load, get the saved jobs from localStorage
  useEffect(() => {
    try {
      const localData = localStorage.getItem('savedJobs');
      if (localData) {
        setSavedJobs(JSON.parse(localData));
      }
    } catch (error) {
      console.error("Failed to parse saved jobs from localStorage", error);
    }
  }, []);

  // Function to remove a job from localStorage and update the UI
  const removeSavedJob = (jobIdToRemove: number) => {
    if (!window.confirm("Are you sure you want to remove this job from your saved list?")) {
      return;
    }

    // Create a new array without the removed job
    const updatedJobs = savedJobs.filter(job => job.id !== jobIdToRemove);
    
    // Update the state to re-render the component
    setSavedJobs(updatedJobs);
    
    // Update localStorage with the new array
    localStorage.setItem('savedJobs', JSON.stringify(updatedJobs));

    alert("Job removed.");
  };
  
  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-4">Saved Jobs</h2>

        {savedJobs.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-lg shadow">
            <p className="text-gray-600">You have no saved jobs yet.</p>
            <p className="text-sm text-gray-400 mt-2">Go to the "Find Work" page to save jobs.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {savedJobs.map(job => (
              <li
                key={job.id}
                className="bg-white p-4 rounded-md shadow-sm border border-gray-200 flex justify-between items-center"
              >
                <div>
                  <p className="font-semibold text-lg text-gray-800">{job.title}</p>
                  <p className="text-sm text-gray-600"><strong>Location:</strong> {job.location}</p>
                  <p className="text-sm text-gray-600"><strong>Posted by:</strong> {job.postedBy.name}</p>
                </div>
                <button
                  className="text-red-600 hover:text-red-700 font-semibold px-3 py-1 rounded-md hover:bg-red-50 transition-colors"
                  onClick={() => removeSavedJob(job.id)}
                  title="Remove Saved Job"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default SavedJobsPage;
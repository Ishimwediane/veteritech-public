'use client';

import React, { useState } from 'react';

const SavedJobsPage = () => {
  const [savedJobs, setSavedJobs] = useState([
    {
      id: 1,
      title: 'Cattle vaccination',
      location: 'Kigali',
      postedBy: 'Farmer Alice',
    },
  ]);

  const removeSavedJob = (id: number) => {
    setSavedJobs(savedJobs.filter(job => job.id !== id));
  };

  const handleLogout = () => {
    alert('Logged out! Implement real logout logic here.');
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">

      <div className="max-w-4xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-4">Saved Jobs</h2>
        {savedJobs.length === 0 ? (
          <p className="text-gray-600">You have no saved jobs yet.</p>
        ) : (
          <ul className="space-y-3">
            {savedJobs.map(job => (
              <li
                key={job.id}
                className="bg-white p-4 rounded-md shadow border border-gray-200 flex justify-between items-center"
              >
                <div>
                  <p className="font-semibold">{job.title}</p>
                  <p className="text-sm text-gray-600">{job.location}</p>
                  <p className="text-sm text-gray-600">Posted by {job.postedBy}</p>
                </div>
                <button
                  className="text-red-600 hover:text-red-700 font-semibold"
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

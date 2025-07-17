'use client';

import React, { useState } from 'react';
import { MapPinIcon, MagnifyingGlassIcon, BriefcaseIcon, ClockIcon } from '@heroicons/react/24/outline';
import { CheckBadgeIcon } from '@heroicons/react/24/solid';

// Dummy data - In a real app, this would come from an API call
const dummyJobs = [
  { id: 1, title: 'Urgent: Cow with Respiratory Issues', farmer: 'John D.', location: 'Springfield', specialization: 'Cattle', animal: 'Cow', posted: '2h ago', description: 'One of my dairy cows is having trouble breathing. Needs immediate attention.', contact: '555-1234', verified: true },
  { id: 2, title: 'Annual Check-up for flock of Sheep', farmer: 'Mary S.', location: 'Green Valley', specialization: 'Livestock', animal: 'Sheep', posted: '1d ago', description: 'Routine health check and vaccinations for a flock of 30 sheep.', contact: '555-5678', verified: true },
  { id: 3, title: 'Horse Lame in Left Hind Leg', farmer: 'Tom B.', location: 'Riverside', specialization: 'Equine', animal: 'Horse', posted: '5d ago', description: 'My prize-winning stallion, "Thunder," is showing signs of lameness.', contact: '555-8765', verified: false },
];

const FindWork = () => {
  const [searchTerm, setSearchTerm] = useState('');
  // In a real app, you would have filters for location, animal, etc.

  const filteredJobs = dummyJobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    job.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">Find Work</h2>
      <p className="text-gray-600 mb-6">Browse job postings from farmers in need of your expertise.</p>

      {/* Search and Filters */}
      <div className="mb-8">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by keyword, animal, or specialization..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {/* Add more filter dropdowns here for location, specialization, etc. */}
      </div>

      {/* Job Listings */}
      <div className="space-y-6">
        {filteredJobs.length > 0 ? filteredJobs.map(job => (
          <div key={job.id} className="bg-gray-50 border border-gray-200 rounded-lg p-6 hover:shadow-xl hover:border-blue-500 transition-all duration-300">
            <div className="flex flex-col sm:flex-row justify-between">
              <div>
                <h3 className="text-xl font-bold text-blue-900">{job.title}</h3>
                <div className="flex items-center mt-2 text-sm text-gray-600 gap-4">
                  <span className="flex items-center"><BriefcaseIcon className="h-4 w-4 mr-1.5" />By: {job.farmer}</span>
                  <span className="flex items-center"><MapPinIcon className="h-4 w-4 mr-1.5" />Location: {job.location}</span>
                  <span className="flex items-center"><ClockIcon className="h-4 w-4 mr-1.5" />Posted: {job.posted}</span>
                </div>
              </div>
              <div className="mt-4 sm:mt-0 text-right">
                {job.verified && (
                  <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full">
                    <CheckBadgeIcon className="h-4 w-4 mr-1" />
                    Verified Farmer
                  </span>
                )}
                <p className="text-lg font-semibold text-gray-700 mt-2">Contact: {job.contact}</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-gray-700">{job.description}</p>
            </div>
            <div className="mt-4 flex gap-4">
              <button className="px-5 py-2 bg-blue-700 text-white font-semibold rounded-lg hover:bg-blue-800 transition-colors">
                Apply Now
              </button>
              <button className="px-5 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">
                View Details
              </button>
            </div>
          </div>
        )) : (
          <p className="text-center text-gray-500 py-10">No jobs match your search.</p>
        )}
      </div>
    </div>
  );
};

export default FindWork;
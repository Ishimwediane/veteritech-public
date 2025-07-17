'use client';

import React from 'react';

const mockData = {
  appointments: { upcoming: 8, completed: 120 },
  pendingConsultations: 3,
  earnings: { monthly: 450000, weekly: 120000 },
  ratings: { average: 4.8, total: 56 },
  reviews: 34,
};

const tabs = [
  { name: 'Best Matches', current: true },
  { name: 'Most Recent', current: false },
  { name: 'Saved Jobs', current: false },
];

const mockJobs = [
  {
    id: 1,
    posted: '29 minutes ago',
    title: 'React Developer Needed for Exciting Web Project',
    type: 'Fixed-price',
    level: 'Intermediate',
    budget: 10000,
    description: 'We are seeking a skilled React developer to join our team for an upcoming web project. The ideal candidate will have a strong foundation in React and be capable of building responsive and dynamic user interfaces. You will collaborate with our design team to implement UI components and enhance user experiences. If you hav...'
  }
];

const DashboardHome: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="pt-20 max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
            <span className="text-2xl font-bold text-green-700 mb-1">{mockData.appointments.upcoming}</span>
            <span className="text-gray-600">Upcoming Appointments</span>
            <span className="text-sm text-gray-400 mt-2">Completed: {mockData.appointments.completed}</span>
          </div>
          <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
            <span className="text-2xl font-bold text-yellow-600 mb-1">{mockData.pendingConsultations}</span>
            <span className="text-gray-600">Pending Consultations</span>
          </div>
          <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
            <span className="text-2xl font-bold text-blue-700 mb-1">{mockData.earnings.monthly.toLocaleString()} RWF</span>
            <span className="text-gray-600">Earnings (This Month)</span>
            <span className="text-sm text-gray-400 mt-2">This Week: {mockData.earnings.weekly.toLocaleString()} RWF</span>
          </div>
          <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
            <span className="text-2xl font-bold text-amber-500 mb-1">{mockData.ratings.average}★</span>
            <span className="text-gray-600">Avg. Rating</span>
            <span className="text-sm text-gray-400 mt-2">{mockData.reviews} Reviews</span>
          </div>
        </div>
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center gap-4">
          <input
            type="text"
            placeholder="Search for jobs"
            className="w-full sm:w-1/2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-[#006838] focus:border-[#006838] text-lg"
          />
        </div>
        <div className="mb-8 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.name}
                className={
                  (tab.current
                    ? 'border-[#006838] text-[#006838]'
                    : 'border-transparent text-gray-500 hover:text-[#006838] hover:border-[#006838]') +
                  ' whitespace-nowrap py-4 px-1 border-b-2 font-medium text-lg focus:outline-none'
                }
                aria-current={tab.current ? 'page' : undefined}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
        <div className="space-y-6">
          {mockJobs.map(job => (
            <div key={job.id} className="bg-gray-100 rounded-lg p-6 shadow flex flex-col gap-2">
              <div className="text-xs text-gray-500 mb-1">Posted {job.posted}</div>
              <div className="text-2xl font-bold text-green-700 mb-2">{job.title}</div>
              <div className="text-sm text-gray-600 mb-2">
                {job.type} &bull; {job.level} &bull; Est. Budget: <span className="font-semibold">{job.budget.toLocaleString()} RWF</span>
              </div>
              <div className="text-gray-700 text-base line-clamp-2">{job.description}</div>
              <div className="flex items-center justify-end gap-4 mt-2">
                <button className="text-gray-500 hover:text-red-600"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></button>
                <button className="text-gray-500 hover:text-green-700"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12l4.5 4.5 6-6" /></svg></button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default DashboardHome;

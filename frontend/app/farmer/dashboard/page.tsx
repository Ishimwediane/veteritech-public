'use client';
import { useState, useEffect } from 'react';

interface Job {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'assigned' | 'completed' | 'cancelled';
  vetName?: string;
  location?: string;
  animal?: string;
  contact?: string;
}

const STATUS_TABS = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Assigned', value: 'assigned' },
  { label: 'Completed', value: 'completed' },
];

const STATUS_TITLES: Record<string, string> = {
  all: 'All Vet Jobs',
  pending: 'Pending Vet Jobs',
  assigned: 'Assigned Vet Jobs',
  completed: 'Completed Vet Jobs',
  cancelled: 'Cancelled Vet Jobs',
};

export default function FarmerHomePage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<'all' | Job['status']>('all');
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      setError('You must be logged in to view jobs.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch('https://veteritech.onrender.com/jobs/myjobs', {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const message = data.message || `Failed to fetch jobs: ${res.status}`;
        setError(message);
        setJobs([]);
        return;
      }

      const data = await res.json();
      setJobs(data.jobs || []);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
      setError('Failed to fetch jobs. Please try again later.');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs =
    selectedStatus === 'all' ? jobs : jobs.filter((job) => job.status === selectedStatus);

  return (
    <section className="p-6 md:p-12 bg-gray-50 text-[#2d2f16] max-w-5xl mx-auto min-h-screen">
      <header className="mb-12 text-center">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-3">
          {STATUS_TITLES[selectedStatus]}
        </h1>
        <p className="text-xl text-gray-600 max-w-xl mx-auto">
          Filter and track your veterinary jobs by status to stay organized.
        </p>
      </header>

      {/* Horizontal navbar */}
      <nav
        className="flex justify-start gap-10 mb-10  pl-6 md:pl-0"
        role="tablist"
        aria-label="Job status filter"
      >
        {STATUS_TABS.map(({ label, value }) => {
          const isSelected = selectedStatus === value;
          return (
            <button
              key={value}
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelectedStatus(value as any)}
              className={`relative text-lg font-medium text-gray-700 hover:text-gray-900 transition whitespace-nowrap ${
                isSelected
                  ? 'text-gray-900 after:absolute after:-bottom-[2px] after:left-0 after:right-0 after:h-[3px] after:bg-gray-400'
                  : ''
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      {/* Jobs List */}
      {loading ? (
        <p className="text-center text-amber-600 font-semibold text-lg">Loading jobs...</p>
      ) : error ? (
        <p className="text-center text-red-600 font-semibold text-lg">{error}</p>
      ) : filteredJobs.length === 0 ? (
        <p className="text-center text-gray-500 italic text-lg">No jobs found for this status.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="relative bg-white rounded-2xl shadow-md border border-gray-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden p-6"
            >
              <span
                className={`absolute top-3 right-3 px-3 py-1 text-xs font-semibold rounded-full shadow-sm ${
                  job.status === 'completed'
                    ? 'bg-green-100 text-green-800'
                    : job.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : job.status === 'cancelled'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {job.status}
              </span>

              <h3 className="text-2xl font-semibold text-gray-900 mb-3">{job.title}</h3>
              <p className="text-gray-700 mb-5 leading-relaxed">{job.description}</p>

              {/* Optional details if available */}
              {(job.location || job.animal || job.contact) && (
                <div className="space-y-1 text-sm text-gray-700 mt-2">
                  {job.location && (
                    <p>
                      📍 <span className="font-medium">{job.location}</span>
                    </p>
                  )}
                  {job.animal && (
                    <p>
                      🐄 <span className="font-medium">{job.animal}</span>
                    </p>
                  )}
                  {job.contact && (
                    <p>
                      📞 <span className="font-medium">{job.contact}</span>
                    </p>
                  )}
                </div>
              )}

              {job.vetName && (
                <div className="mt-3 p-3 bg-blue-50 rounded-md border border-blue-200">
                  <p className="font-semibold text-blue-800">Assigned Vet: {job.vetName}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

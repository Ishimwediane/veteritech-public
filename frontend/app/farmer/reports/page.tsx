'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Report {
  id: number;
  jobTitle: string;
  animalTreated: string;
  ownerEmail: string;
  ownerLocation: string;
  diagnosis: string;
  treatmentDescription: string;
  vaccination?: string;
  createdAt: string;
  veterinarian: {
    id: number;
    name: string;
    email: string;
  };
}

const FarmerReportsPage = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // You can add user info retrieval logic here if you store it locally
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
  // Optional: If you store user role somewhere locally, validate it here before API call

  useEffect(() => {
    if (!token) {
      setError('You must be logged in to view your reports.');
      setLoading(false);
      return;
    }

    // Clear previous error & reports before new fetch
    setError(null);
    setReports([]);

    axios
      .get<{ success: boolean; reports: Report[] }>(
        'https://veteritech.onrender.com/reports/myjobreports',
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      .then((res) => {
        console.log('API response:', res.data); // Debug API response
        if (res.data.success) {
          const sortedReports = res.data.reports.sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setReports(sortedReports);
        } else {
          setError('Failed to load reports from server.');
        }
      })
      .catch((err) => {
        console.error('API error:', err);
        if (err.response?.status === 403) {
          setError('Access denied. You do not have permission to view these reports.');
        } else {
          setError('Failed to load reports. Please try again later.');
        }
      })
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return <div className="text-center py-8 text-gray-600">Loading your reports...</div>;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-4 mt-10 text-center text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-gray-900">Your Veterinary Reports</h1>

        {reports.length === 0 ? (
          <p className="text-gray-500">No reports have been submitted for your animals yet.</p>
        ) : (
          <div className="space-y-6">
            {reports.map((report) => (
              <div
                key={report.id}
                className="bg-white p-6 rounded-xl shadow-md border border-gray-200"
              >
                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-xl font-semibold text-gray-800">{report.jobTitle}</h2>
                  <time
                    className="text-sm text-gray-500"
                    dateTime={new Date(report.createdAt).toISOString()}
                    title={new Date(report.createdAt).toLocaleString()}
                  >
                    {new Date(report.createdAt).toLocaleDateString()}
                  </time>
                </div>

                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm text-gray-700">
                  <div>
                    <dt className="font-medium text-gray-600">Animal Treated</dt>
                    <dd>{report.animalTreated}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-gray-600">Veterinarian</dt>
                    <dd>
                      {report.veterinarian.name} ({report.veterinarian.email})
                    </dd>
                  </div>
                  <div className="md:col-span-2">
                    <dt className="font-medium text-gray-600">Diagnosis</dt>
                    <dd>{report.diagnosis}</dd>
                  </div>
                  <div className="md:col-span-2">
                    <dt className="font-medium text-gray-600">Treatment Description</dt>
                    <dd>{report.treatmentDescription}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-gray-600">Vaccination</dt>
                    <dd>{report.vaccination || 'N/A'}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-gray-600">Farmer's Email</dt>
                    <dd>{report.ownerEmail}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-gray-600">Farmer's Location</dt>
                    <dd>{report.ownerLocation}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FarmerReportsPage;

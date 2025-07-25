'use client';

import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import axios from 'axios';

// A type for the report object for better TypeScript support
interface Report {
  id: number;
  jobTitle: string;
  animalTreated: string;
  ownerEmail: string;
  ownerLocation: string;
  diagnosis: string;
  treatmentDescription: string;
  vaccination: string;
  createdAt: string;
}

// The initial state for the form, used for both setup and resetting
const initialFormData = {
  jobTitle: '',
  animalTreated: '',
  ownerEmail: '',
  ownerLocation: '',
  diagnosis: '',
  treatmentDescription: '',
  vaccination: '',
};

const API_URL = 'https://veteritech.onrender.com/reports/myreports';

const ReportsPage = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState(initialFormData);

  // This effect runs once when the component mounts to fetch existing reports
  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      setError(null);

      // FIX: Use 'authToken' which is the correct key from your localStorage
      const token = localStorage.getItem('authToken');

      // Guard Clause: If no token is found, stop the process and show an error.
      if (!token) {
        setError('Authentication error. Please log in again.');
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setReports(response.data.reports);
      } catch (err: any) {
        console.error('Error fetching reports:', err);
        const errorMessage = err.response?.data?.message || 'Failed to fetch reports. Your session may have expired.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []); // The empty array [] ensures this runs only once.

  // Handles changes to any of the form inputs
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handles the submission of the new report form
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    // FIX: Use 'authToken' here as well for the POST request
    const token = localStorage.getItem('authToken');

    // Guard Clause: Ensure the user is still logged in before submitting.
    if (!token) {
      setError('Authentication error. Please log in again to submit a report.');
      setSubmitting(false);
      return;
    }

    try {
      const response = await axios.post(API_URL, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const newReport = response.data.report || response.data;
      setReports([newReport, ...reports]); // Add new report to the top of the list
      setFormData(initialFormData); // Reset the form fields
      alert('Report successfully saved and sent to farmer.');
    } catch (err: any) {
      console.error('Error submitting report:', err);
      const errorMessage = err.response?.data?.message || 'Failed to save report. Please check all fields and try again.';
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">Veterinarian Reports</h2>

        {/* --- New Report Form --- */}
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-10">
          <h3 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2">Create New Report</h3>
          
          {error && <p className="text-red-600 bg-red-100 p-3 rounded-md mb-4">{error}</p>}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" name="jobTitle" value={formData.jobTitle} onChange={handleChange} placeholder="Job Title (e.g., Annual Checkup)" required className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700" />
            <input type="text" name="animalTreated" value={formData.animalTreated} onChange={handleChange} placeholder="Animal Treated (e.g., Cow)" required className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700" />
            <input type="email" name="ownerEmail" value={formData.ownerEmail} onChange={handleChange} placeholder="Farmer's Email" required className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700" />
            <input type="text" name="ownerLocation" value={formData.ownerLocation} onChange={handleChange} placeholder="Farmer's Location" required className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700" />
          </div>
          
          <div className="mt-4">
            <textarea name="diagnosis" value={formData.diagnosis} onChange={handleChange} placeholder="Diagnosis" required rows={3} className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700 resize-none" />
          </div>
          <div className="mt-4">
            <textarea name="treatmentDescription" value={formData.treatmentDescription} onChange={handleChange} placeholder="Treatment Description" required rows={3} className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700 resize-none" />
          </div>
          <div className="mt-4">
            <input type="text" name="vaccination" value={formData.vaccination} onChange={handleChange} placeholder="Vaccination (e.g., Rabies Shot, or N/A)" className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700" />
          </div>

          <div className="mt-6">
            <button type="submit" disabled={submitting} className="w-full sm:w-auto bg-green-700 text-white px-6 py-2 rounded-md font-semibold hover:bg-green-800 transition disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? 'Submitting...' : 'Save & Send Report'}
            </button>
          </div>
        </form>

        {/* --- Previous Reports List --- */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2">Previous Reports</h3>
          {loading ? (
            <p className="text-center text-gray-500 py-4">Loading reports...</p>
          ) : reports.length === 0 && !error ? (
            <p className="text-center text-gray-500 py-4">No reports found. Create your first one above!</p>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <div key={report.id} className="bg-gray-50 p-4 rounded-md border border-gray-200">
                  <p className="font-bold text-gray-800">{report.jobTitle}</p>
                  <p><strong className="font-semibold">Animal:</strong> {report.animalTreated}</p>
                  <p><strong className="font-semibold">Farmer:</strong> {report.ownerEmail} ({report.ownerLocation})</p>
                  <p><strong className="font-semibold">Diagnosis:</strong> {report.diagnosis}</p>
                  <p><strong className="font-semibold">Treatment:</strong> {report.treatmentDescription}</p>
                  {report.vaccination && <p><strong className="font-semibold">Vaccination:</strong> {report.vaccination}</p>}
                  <p className="text-xs text-gray-500 mt-2">Created: {new Date(report.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
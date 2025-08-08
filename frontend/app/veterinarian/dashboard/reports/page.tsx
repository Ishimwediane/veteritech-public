'use client';

import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import axios from 'axios';

// --- INTERFACES ---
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

interface FormData {
  jobTitle: string;
  animalTreated: string;
  ownerEmail: string;
  ownerLocation: string;
  diagnosis: string;
  treatmentDescription: string;
  vaccination: string;
}

// --- INITIAL STATE & CONSTANTS ---
const initialFormData: FormData = {
  jobTitle: '',
  animalTreated: '',
  ownerEmail: '',
  ownerLocation: '',
  diagnosis: '',
  treatmentDescription: '',
  vaccination: '',
};
const API_URL = 'https://veteritech.onrender.com/reports/myreports';


// --- REUSABLE COMPONENTS ---

// Reusable Alert component for feedback
const Alert = ({ message, type }: { message: string | null; type: 'success' | 'error' }) => {
  if (!message) return null;
  const styles = type === 'error'
    ? 'bg-red-100 border-red-400 text-red-700'
    : 'bg-green-100 border-green-400 text-green-700';
  return (
    <div className={`border px-4 py-3 rounded-md mb-6 ${styles}`} role="alert">
      <span>{message}</span>
    </div>
  );
};

// CORRECT FormInput component that passes all props through
const FormInput = ({ label, name, ...props }: any) => (
  <div>
    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    <input
      id={name}
      name={name}
      {...props} // <-- THIS IS THE FIX. It passes value, onChange, etc.
      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600"
    />
  </div>
);

// CORRECT FormTextarea component
const FormTextarea = ({ label, name, ...props }: any) => (
  <div>
    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    <textarea
      id={name}
      name={name}
      {...props} // <-- THIS IS THE FIX. It passes value, onChange, etc.
      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600 resize-none"
    />
  </div>
);


// --- MAIN PAGE COMPONENT ---
const ReportsPage = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('Authentication error. Please log in again.');
        setLoading(false);
        return;
      }
      try {
        const response = await axios.get<{ reports: Report[] }>(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const sortedReports = response.data.reports.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setReports(sortedReports);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch reports.');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMessage(null);
    const token = localStorage.getItem('authToken');
    if (!token) {
      setError('Authentication error. Please log in again.');
      setSubmitting(false);
      return;
    }
    try {
      const response = await axios.post<{ report: Report }>(API_URL, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReports([response.data.report, ...reports]);
      setFormData(initialFormData);
      setSuccessMessage('Report successfully saved and sent.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pt-16 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Veterinarian Dashboard</h1>
          <p className="mt-2 text-lg text-gray-600">Create new reports and view your submission history.</p>
        </header>

        <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mb-12">
          <h2 className="text-2xl font-semibold mb-6 text-gray-800">Create New Report</h2>
          <Alert message={error} type="error" />
          <Alert message={successMessage} type="success" />
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput label="Job Title" name="jobTitle" value={formData.jobTitle} onChange={handleChange} placeholder="e.g., Annual Checkup" required />
              <FormInput label="Animal Treated" name="animalTreated" value={formData.animalTreated} onChange={handleChange} placeholder="e.g., Holstein Cow" required />
              <FormInput label="Farmer's Email" name="ownerEmail" type="email" value={formData.ownerEmail} onChange={handleChange} placeholder="farmer@example.com" required />
              <FormInput label="Farmer's Location" name="ownerLocation" value={formData.ownerLocation} onChange={handleChange} placeholder="e.g., Springfield" required />
            </div>
            <FormTextarea label="Diagnosis" name="diagnosis" value={formData.diagnosis} onChange={handleChange} placeholder="Detailed diagnosis of the animal's condition." required rows={4} />
            <FormTextarea label="Treatment Description" name="treatmentDescription" value={formData.treatmentDescription} onChange={handleChange} placeholder="Description of the treatment administered." required rows={4} />
            <FormInput label="Vaccination" name="vaccination" value={formData.vaccination} onChange={handleChange} placeholder="e.g., Rabies Shot, or N/A" />
            <div className="pt-2">
              <button type="submit" disabled={submitting} className="w-full sm:w-auto inline-flex justify-center items-center px-8 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-700 hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                {submitting ? 'Submitting...' : 'Save & Send Report'}
              </button>
            </div>
          </form>
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-6 text-gray-800">Previous Reports</h2>
          {loading ? <div className="text-center text-gray-600 py-8">Loading reports...</div>
            : reports.length === 0 && !error ? <div className="text-center text-gray-500 py-8 bg-white rounded-xl shadow-sm">No reports found. Create your first one above!</div>
            : <div className="space-y-6">
                {reports.map((report) => (
                  <div key={report.id} className="bg-white p-5 rounded-xl shadow-md border border-gray-200 transition-shadow hover:shadow-lg">
                    <div className="flex justify-between items-start">
                      <h3 className="text-lg font-bold text-gray-900">{report.jobTitle}</h3>
                      <p className="text-sm text-gray-500 flex-shrink-0 ml-4">{new Date(report.createdAt).toLocaleDateString()}</p>
                    </div>
                    <dl className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                      <div className="pt-2"><dt className="font-semibold text-gray-600">Animal</dt><dd className="text-gray-800">{report.animalTreated}</dd></div>
                      <div className="pt-2"><dt className="font-semibold text-gray-600">Farmer</dt><dd className="text-gray-800">{report.ownerEmail} ({report.ownerLocation})</dd></div>
                      <div className="pt-2"><dt className="font-semibold text-gray-600">Diagnosis</dt><dd className="text-gray-800">{report.diagnosis}</dd></div>
                      <div className="pt-2"><dt className="font-semibold text-gray-600">Treatment</dt><dd className="text-gray-800">{report.treatmentDescription}</dd></div>
                      {report.vaccination && <div className="pt-2"><dt className="font-semibold text-gray-600">Vaccination</dt><dd className="text-gray-800">{report.vaccination}</dd></div>}
                    </dl>
                  </div>
                ))}
              </div>
          }
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
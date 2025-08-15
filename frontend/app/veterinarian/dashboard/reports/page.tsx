'use client';

import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import axios from 'axios';

interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  contact: string;
  animal: string;
  postedBy: {
    id: number;
    name: string;
    email: string;
  };
  status: string;
  savedBy: any[];
  assignedTo: {
    id: number;
    name: string;
    email: string;
    specialization: string;
  };
  isPrivate: boolean;
  createdAt: string;
}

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
  jobId: string;
  jobTitle: string;
  animalTreated: string;
  ownerEmail: string;
  ownerLocation: string;
  diagnosis: string;
  treatmentDescription: string;
  vaccination: string;
}

const initialFormData: FormData = {
  jobId: '',
  jobTitle: '',
  animalTreated: '',
  ownerEmail: '',
  ownerLocation: '',
  diagnosis: '',
  treatmentDescription: '',
  vaccination: '',
};

const ReportsPage = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);

  const [editingReportId, setEditingReportId] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Report>>({});
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<Report | null>(null);
  const [deleteSubmittingId, setDeleteSubmittingId] = useState<number | null>(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;

  // Fetch assigned jobs
  useEffect(() => {
    if (!token) return;
    axios
      .get<{ success: boolean; jobs: Job[] }>('https://veteritech.onrender.com/jobs/myassignedjobs', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data.success) setJobs(res.data.jobs);
        else setError('Failed to fetch assigned jobs.');
      })
      .catch(() => setError('Failed to fetch assigned jobs.'));
  }, [token]);

  // Fetch previous reports
  useEffect(() => {
    if (!token) return;
    setLoading(true);
    axios
      .get<{ reports: Report[] }>('https://veteritech.onrender.com/reports/myreports', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const sortedReports = res.data.reports.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setReports(sortedReports);
      })
      .catch(() => setError('Failed to fetch reports.'))
      .finally(() => setLoading(false));
  }, [token]);

  // On job selection, autofill form fields
  const handleJobSelect = (e: ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const selectedJob = jobs.find((job) => job.id.toString() === selectedId);
    if (!selectedJob) {
      setFormData(initialFormData);
      return;
    }

    setFormData({
      jobId: selectedId,
      jobTitle: selectedJob.title,
      animalTreated: selectedJob.animal || '',
      ownerEmail: selectedJob.postedBy.email || '',
      ownerLocation: selectedJob.location || '',
      diagnosis: '',
      treatmentDescription: '',
      vaccination: '',
    });
  };

  // Handle changes in new report form inputs (except read-only jobTitle)
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'jobTitle') return;
    setFormData({ ...formData, [name]: value });
  };

  // Submit new report form
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('Authentication error. Please log in again.');
      return;
    }
    if (!formData.jobId) {
      setError('Please select an assigned job.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const res = await axios.post<{ report: Report }>(
        'https://veteritech.onrender.com/reports/reports',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReports([res.data.report, ...reports]);
      setFormData(initialFormData);
      setSuccessMessage('Report successfully saved and sent.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError('Failed to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  // Editing handlers
  const handleEditClick = (report: Report) => {
    setEditingReportId(report.id);
    setEditFormData({
      animalTreated: report.animalTreated,
      ownerEmail: report.ownerEmail,
      ownerLocation: report.ownerLocation,
      diagnosis: report.diagnosis,
      treatmentDescription: report.treatmentDescription,
      vaccination: report.vaccination,
    });
    setEditError(null);
  };

  const handleEditChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancelEdit = () => {
    setEditingReportId(null);
    setEditFormData({});
    setEditError(null);
  };

  const handleSaveEdit = async (id: number) => {
    if (!token) {
      setEditError('Authentication error. Please log in again.');
      return;
    }
    setEditSubmitting(true);
    setEditError(null);

    try {
      const res = await axios.put<{ report: Report }>(
        `https://veteritech.onrender.com/reports/reports/${id}`,
        editFormData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReports((prev) =>
        prev.map((r) => (r.id === id ? res.data.report : r))
      );
      setEditingReportId(null);
      setEditFormData({});
    } catch {
      setEditError('Failed to save report.');
    } finally {
      setEditSubmitting(false);
    }
  };

  // Delete modal handlers
  const openDeleteModal = (report: Report) => {
    setReportToDelete(report);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setReportToDelete(null);
  };

  const confirmDelete = async () => {
    if (!token || !reportToDelete) {
      setError('Authentication error. Please log in again.');
      closeDeleteModal();
      return;
    }
    setDeleteSubmittingId(reportToDelete.id);
    setError(null);

    try {
      await axios.delete(`https://veteritech.onrender.com/reports/reports/${reportToDelete.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReports((prev) => prev.filter((r) => r.id !== reportToDelete.id));
      closeDeleteModal();
    } catch {
      setError('Failed to delete report.');
      closeDeleteModal();
    } finally {
      setDeleteSubmittingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pt-16 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Veterinarian Dashboard</h1>
          <p className="mt-2 text-lg text-gray-600">Create new reports and view your submission history.</p>
        </header>

        {/* Form */}
        <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mb-12">
          <h2 className="text-2xl font-semibold mb-6 text-gray-800">Create New Report</h2>
          {error && (
            <div className="border px-4 py-3 rounded-md mb-6 bg-red-100 border-red-400 text-red-700" role="alert">
              {error}
            </div>
          )}
          {successMessage && (
            <div className="border px-4 py-3 rounded-md mb-6 bg-green-100 border-green-400 text-green-700" role="alert">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="jobId" className="block text-sm font-medium text-gray-700 mb-1">
                Select Assigned Job
              </label>
              <select
                id="jobId"
                name="jobId"
                value={formData.jobId}
                onChange={handleJobSelect}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600"
              >
                <option value="">-- Select Job --</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <div>
                <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-1">
                  Job Title (readonly)
                </label>
                <input
                  id="jobTitle"
                  name="jobTitle"
                  value={formData.jobTitle}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed shadow-sm"
                />
              </div>

              <div>
                <label htmlFor="animalTreated" className="block text-sm font-medium text-gray-700 mb-1">
                  Animal Treated
                </label>
                <input
                  id="animalTreated"
                  name="animalTreated"
                  value={formData.animalTreated}
                  onChange={handleChange}
                  placeholder="e.g., Holstein Cow"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600"
                  required
                />
              </div>

              <div>
                <label htmlFor="ownerEmail" className="block text-sm font-medium text-gray-700 mb-1">
                  Farmer's Email
                </label>
                <input
                  id="ownerEmail"
                  name="ownerEmail"
                  type="email"
                  value={formData.ownerEmail}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600"
                  required
                />
              </div>

              <div>
                <label htmlFor="ownerLocation" className="block text-sm font-medium text-gray-700 mb-1">
                  Farmer's Location
                </label>
                <input
                  id="ownerLocation"
                  name="ownerLocation"
                  value={formData.ownerLocation}
                  onChange={handleChange}
                  placeholder="e.g., Springfield"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600"
                  required
                />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="diagnosis" className="block text-sm font-medium text-gray-700 mb-1">
                Diagnosis
              </label>
              <textarea
                id="diagnosis"
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleChange}
                placeholder="Detailed diagnosis of the animal's condition."
                required
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600 resize-none"
              />
            </div>

            <div className="mt-4">
              <label htmlFor="treatmentDescription" className="block text-sm font-medium text-gray-700 mb-1">
                Treatment Description
              </label>
              <textarea
                id="treatmentDescription"
                name="treatmentDescription"
                value={formData.treatmentDescription}
                onChange={handleChange}
                placeholder="Description of the treatment administered."
                required
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600 resize-none"
              />
            </div>

            <div className="mt-4">
              <label htmlFor="vaccination" className="block text-sm font-medium text-gray-700 mb-1">
                Vaccination
              </label>
              <input
                id="vaccination"
                name="vaccination"
                value={formData.vaccination}
                onChange={handleChange}
                placeholder="e.g., Rabies Shot, or N/A"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600"
              />
            </div>

            <div className="pt-6">
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex justify-center items-center px-8 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-700 hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Save & Send Report'}
              </button>
            </div>
          </form>
        </div>

        {/* Previous Reports */}
        <div>
          <h2 className="text-2xl font-semibold mb-6 text-gray-800">Previous Reports</h2>
          {loading ? (
            <div className="text-center text-gray-600 py-8">Loading reports...</div>
          ) : reports.length === 0 ? (
            <div className="text-center text-gray-500 py-8 bg-white rounded-xl shadow-sm">
              No reports found. Create your first one above!
            </div>
          ) : (
            <div className="space-y-6">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="bg-white p-5 rounded-xl shadow-md border border-gray-200 hover:shadow-lg relative"
                >
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-gray-900">{report.jobTitle}</h3>
                    <p className="text-sm text-gray-500">{new Date(report.createdAt).toLocaleDateString()}</p>
                  </div>

                  <dl className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                    <div>
                      <dt className="font-semibold text-gray-600">Animal</dt>
                      {editingReportId === report.id ? (
                        <input
                          type="text"
                          name="animalTreated"
                          value={editFormData.animalTreated ?? ''}
                          onChange={handleEditChange}
                          className="w-full px-2 py-1 border border-gray-300 rounded-md"
                        />
                      ) : (
                        <dd>{report.animalTreated}</dd>
                      )}
                    </div>
                    <div>
                      <dt className="font-semibold text-gray-600">Farmer</dt>
                      {editingReportId === report.id ? (
                        <>
                          <input
                            type="email"
                            name="ownerEmail"
                            value={editFormData.ownerEmail ?? ''}
                            onChange={handleEditChange}
                            className="w-full px-2 py-1 border border-gray-300 rounded-md mb-1"
                          />
                          <input
                            type="text"
                            name="ownerLocation"
                            value={editFormData.ownerLocation ?? ''}
                            onChange={handleEditChange}
                            className="w-full px-2 py-1 border border-gray-300 rounded-md"
                          />
                        </>
                      ) : (
                        <dd>
                          {report.ownerEmail} ({report.ownerLocation})
                        </dd>
                      )}
                    </div>
                    <div>
                      <dt className="font-semibold text-gray-600">Diagnosis</dt>
                      {editingReportId === report.id ? (
                        <textarea
                          name="diagnosis"
                          value={editFormData.diagnosis ?? ''}
                          onChange={handleEditChange}
                          rows={3}
                          className="w-full px-2 py-1 border border-gray-300 rounded-md resize-none"
                        />
                      ) : (
                        <dd>{report.diagnosis}</dd>
                      )}
                    </div>
                    <div>
                      <dt className="font-semibold text-gray-600">Treatment</dt>
                      {editingReportId === report.id ? (
                        <textarea
                          name="treatmentDescription"
                          value={editFormData.treatmentDescription ?? ''}
                          onChange={handleEditChange}
                          rows={3}
                          className="w-full px-2 py-1 border border-gray-300 rounded-md resize-none"
                        />
                      ) : (
                        <dd>{report.treatmentDescription}</dd>
                      )}
                    </div>
                    <div>
                      <dt className="font-semibold text-gray-600">Vaccination</dt>
                      {editingReportId === report.id ? (
                        <input
                          type="text"
                          name="vaccination"
                          value={editFormData.vaccination ?? ''}
                          onChange={handleEditChange}
                          className="w-full px-2 py-1 border border-gray-300 rounded-md"
                        />
                      ) : (
                        <dd>{report.vaccination || 'N/A'}</dd>
                      )}
                    </div>
                  </dl>

                  {/* Icons */}
                  <div className="absolute bottom-5 right-5 flex space-x-3">
                    {/* Edit / Cancel */}
                    <button
                      type="button"
                      onClick={() => {
                        if (editingReportId === report.id) {
                          handleCancelEdit();
                        } else {
                          handleEditClick(report);
                        }
                      }}
                      aria-label={editingReportId === report.id ? 'Cancel edit' : 'Edit report'}
                      title={editingReportId === report.id ? 'Cancel edit' : 'Edit report'}
                    >
                      {editingReportId === report.id ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6 text-gray-600 hover:text-gray-900 cursor-pointer"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6 text-green-600 hover:text-green-800 cursor-pointer"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11 5h6M7 7v12a2 2 0 002 2h8a2 2 0 002-2V7M7 7h10M7 7l-4 4m0 0v6a2 2 0 002 2h2"
                          />
                        </svg>
                      )}
                    </button>

                    {/* Save */}
                    {editingReportId === report.id && (
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(report.id)}
                        disabled={editSubmitting}
                        aria-label="Save report"
                        title="Save report"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6 text-green-600 hover:text-green-800 cursor-pointer"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </button>
                    )}

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => openDeleteModal(report)}
                      disabled={deleteSubmittingId === report.id}
                      aria-label="Delete report"
                      title="Delete report"
                      className="hover:text-red-600"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-6 w-6 cursor-pointer ${
                          deleteSubmittingId === report.id
                            ? 'opacity-50 cursor-not-allowed'
                            : 'text-green-600 hover:text-green-800'
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5-4h4m-4 0a1 1 0 00-1 1v1h6V4a1 1 0 00-1-1m-4 0h4"
                        />
                      </svg>
                    </button>
                  </div>

                  {editError && editingReportId === report.id && (
                    <p className="text-red-600 mt-2">{editError}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && reportToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Confirm Delete
            </h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete the report for{' '}
              <strong>{reportToDelete.jobTitle}</strong>?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={closeDeleteModal}
                className="px-4 py-2 rounded-md bg-gray-300 text-gray-700 hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteSubmittingId === reportToDelete.id}
                className={`px-4 py-2 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-600 ${
                  deleteSubmittingId === reportToDelete.id
                    ? 'bg-red-400 cursor-not-allowed'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {deleteSubmittingId === reportToDelete.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;

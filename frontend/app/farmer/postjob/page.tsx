'use client';

import { useState, useEffect, FormEvent } from 'react';
<<<<<<< HEAD
import { X, Loader2, Pencil, Trash2, CheckCircle2, Star } from 'lucide-react';
=======
import { X, Loader2, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
>>>>>>> dash
import toast from 'react-hot-toast';
import axios from 'axios';

interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  animal: string;
  contact: string;
  status: string;
  vet?: {
    id: number;
    name: string;
    specialisation: string;
    location: string;
  };
}

interface Livestock {
  animalType: string;
}

<<<<<<< HEAD
interface Rating {
  id: number;
  userId: number;
  veterinarianId: number;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

// Star display component with orange stars
const StarDisplay = ({ rating = 0 }: { rating?: number }) => (
  <div className="flex space-x-1 mt-1">
    {[1, 2, 3, 4, 5].map((val) => (
      <Star
        key={val}
        className={`h-4 w-4 ${
          val <= Math.round(rating) ? 'text-orange-500 fill-orange-500' : 'text-gray-300'
        }`}
      />
    ))}
  </div>
);

// Interactive star rating with orange stars
const StarRating = ({ rating, setRating }: { rating: number; setRating: (val: number) => void }) => (
  <div className="flex space-x-1 mt-2">
    {[1, 2, 3, 4, 5].map((val) => (
      <Star
        key={val}
        className={`h-6 w-6 cursor-pointer ${
          val <= rating ? 'text-orange-500 fill-orange-500' : 'text-gray-300'
        }`}
        onClick={() => setRating(val)}
      />
    ))}
  </div>
);

=======
>>>>>>> dash
export default function HireVetPage() {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  // Confirmation states
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);

<<<<<<< HEAD
  // Complete confirmation and rating modal states
=======
>>>>>>> dash
  const [completeConfirmOpen, setCompleteConfirmOpen] = useState(false);
  const [completeJobId, setCompleteJobId] = useState<number | null>(null);
  const [submittingRating, setSubmittingRating] = useState(false);

  const [livestockList, setLivestockList] = useState<Livestock[]>([]);

<<<<<<< HEAD
  // Toast helper
=======
  // ✅ Toast helper
>>>>>>> dash
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    type === 'success' ? toast.success(message) : toast.error(message);
  };

  const API_URL = 'https://veteritech.onrender.com/livestock/livestock';

  const fetchLivestock = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_URL);
      setLivestockList(res.data.livestock || []);
    } catch (err) {
<<<<<<< HEAD
      showToast('Failed to fetch livestock.', 'error');
=======
      showToast('Failed to fetch livestock.', 'error'); // ✅ fixed here
>>>>>>> dash
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLivestock();
  }, []);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setEditOpen(false);
        setConfirmOpen(false);
        setCompleteConfirmOpen(false);
      }
    };
    window.addEventListener('keyup', esc);
    return () => window.removeEventListener('keyup', esc);
  }, []);

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch('https://veteritech.onrender.com/jobs/myjobs', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setJobs(data.jobs || []);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
      showToast('Failed to fetch jobs. Please try again later.', 'error');
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Delete with confirmation
  const handleDelete = (id: number) => {
    setConfirmMessage('Are you sure you want to delete this job?');
    setConfirmAction(() => () => deleteJob(id));
    setConfirmOpen(true);
  };

  const deleteJob = async (id: number) => {
    setConfirmOpen(false);
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch(`https://veteritech.onrender.com/jobs/jobs/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        showToast('Failed to delete job.', 'error');
        return;
      }

      setJobs(jobs.filter(job => job.id !== id));
      showToast('Job deleted successfully.');
    } catch (err) {
      console.error(err);
      showToast('Error deleting job.', 'error');
    }
  };

  // Handle "Complete" button click: open the combined complete+rate modal
  const handleCompleteClick = (job: Job) => {
    setCompleteJobId(job.id);
    setCompleteConfirmOpen(true);
  };

<<<<<<< HEAD
  // Confirm mark job as complete and optionally submit rating
  const confirmMarkCompleteWithRating = async (
    job: Job | null,
    rating: number | null,
    comment: string
  ) => {
    if (!job) return false;
=======
  const confirmMarkComplete = async () => {
    if (completeJobId === null) return;
>>>>>>> dash

    // Submit rating if vet assigned and rating given
    if (job.vet && rating && rating > 0) {
      setSubmittingRating(true);
      try {
        const token = localStorage.getItem('authToken');
        await axios.post(
          `https://veteritech.onrender.com/vets/${job.vet.id}/ratings`,
          { rating, comment },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        showToast('Rating submitted successfully!');
      } catch (err) {
        showToast('Failed to submit rating. Please try again.', 'error');
        setSubmittingRating(false);
        return false; // Stop if rating submission fails
      }
      setSubmittingRating(false);
    }

    // Now mark job complete
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch(`https://veteritech.onrender.com/jobs/jobs/${job.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'completed' }),
      });

      if (!res.ok) {
        showToast('Failed to mark as complete.', 'error');
<<<<<<< HEAD
        return false;
      }

      setJobs(jobs.map(j => (j.id === job.id ? { ...j, status: 'completed' } : j)));
=======
        return;
      }

      setJobs(jobs.map(job => (job.id === completeJobId ? { ...job, status: 'completed' } : job)));
>>>>>>> dash
      showToast('Job marked as completed.');
      setCompleteJobId(null);
      return true;
    } catch (err) {
<<<<<<< HEAD
      showToast('Network error while marking job as complete.', 'error');
      return false;
=======
      console.error(err);
      showToast('Network error while marking job as complete.', 'error');
>>>>>>> dash
    }
  };

  const postJob = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const form = e.currentTarget as HTMLFormElement;
    const data = Object.fromEntries(new FormData(form));

    if (!(data.title && data.description && data.location)) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch('https://veteritech.onrender.com/jobs/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.message || 'Failed to post job.');
        return;
      }

      showToast('Job posted successfully!');
      setOpen(false);
      form.reset();
      setJobs(prev => [...prev, result.job]);
    } catch (err) {
      console.error(err);
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateJob = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingJob) return;

    const form = e.currentTarget as HTMLFormElement;
    const data = Object.fromEntries(new FormData(form));

    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch(`https://veteritech.onrender.com/jobs/jobs/${editingJob.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (!res.ok) {
        setError(result.message || 'Failed to update job.');
        return;
      }

      showToast('Job updated successfully!');
      setEditOpen(false);
      setEditingJob(null);
      fetchJobs();
    } catch (err) {
      console.error(err);
      setError('Update failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
<<<<<<< HEAD
    <main className="p-6 md:p-12 bg-gray-50 text-[#2d2f16] space-y-16 relative z-0">
=======
<main className="p-6 md:p-12 bg-gray-50 text-[#2d2f16] space-y-16 relative z-0">
>>>>>>> dash

      {/* Hero */}
      <section className="bg-white rounded-xl shadow-md p-8 text-center">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-4">Healthy Animals, Thriving Farm</h1>
        <p className="text-lg text-gray-700 max-w-2xl mx-auto">
          A professional veterinarian is your best investment in productivity and peace of mind.
        </p>
        <button
          onClick={() => setOpen(true)}
          className="mt-6 bg-amber-400 text-[#2d2f16] px-8 py-3 rounded-md font-semibold hover:bg-amber-500 transition"
        >
          Post a Vet Job
        </button>
      </section>

      {/* Why hire a vet */}
      <section className="grid gap-6 md:grid-cols-3">
        {[
          ['🩺 Prevent Costly Diseases', 'Routine check‑ups detect issues early—saving animals and money.'],
          ['📊 Boost Productivity', 'Healthy livestock gain weight faster and produce more.'],
          ['💡 Expert Advice', 'Get tailored feeding, breeding and housing recommendations.'],
        ].map(([title, desc]) => (
          <div key={title} className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
            <p className="text-gray-700 text-sm">{desc}</p>
          </div>
        ))}
      </section>

      {/* CTA */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Ready to secure your farm’s future?</h2>
        <p className="max-w-xl mx-auto">Post your job in minutes. Qualified vets will respond.</p>
        <button
          onClick={() => setOpen(true)}
          className="bg-amber-400 text-[#2d2f16] px-10 py-3 rounded-lg font-semibold hover:bg-white transition"
        >
          Post a Vet Job Now
        </button>
      </div>

      {/* Jobs Section */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-800">Your Posted Vet Jobs</h2>

        {jobs.length === 0 ? (
          <p className="text-gray-500">No jobs posted yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {jobs.map(job => (
<<<<<<< HEAD
              <div
                key={job.id}
                className="relative bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md border border-gray-100 
                hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
              >
                {/* Status Badge */}
                <span
                  className={`absolute top-3 right-3 px-3 py-1 text-xs font-semibold rounded-full shadow-sm
                    ${job.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : job.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-amber-100 text-amber-800'
                    }`}
                >
                  {job.status}
                </span>

                <div className="p-5 flex flex-col gap-3">
                  <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{job.description}</p>

                  <div className="space-y-1 text-sm text-gray-700">
                    <p>📍 <span className="font-medium">{job.location}</span></p>
                    <p>🐄 <span className="font-medium">{job.animal}</span></p>
                    <p>📞 <span className="font-medium">{job.contact}</span></p>
                  </div>

                  {/* Assigned vet info */}
                  {job.vet && (
                    <div className="mt-2 p-3 bg-amber-50 rounded-md border border-amber-200">
                      <p className="font-semibold text-amber-700">Assigned Vet: {job.vet.name}</p>
                      <p className="text-sm text-amber-600">Specialization: {job.vet.specialisation}</p>
                      <p className="text-sm text-amber-600">Location: {job.vet.location}</p>
                    </div>
=======
              <div key={job.id} className="bg-white rounded-lg shadow-md p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold">{job.title}</h3>
                  <span className="text-sm text-green-700 capitalize">{job.status}</span>
                </div>
                <p className="text-sm">{job.description}</p>
                <p className="text-sm">📍 {job.location}</p>
                <p className="text-sm">🐄 {job.animal}</p>
                <p className="text-sm">📞 {job.contact}</p>
                <div className="flex gap-3 pt-2">
                  <button className="text-blue-600 hover:text-blue-800" onClick={() => { setEditingJob(job); setEditOpen(true); }}>
                    <Pencil size={18} />
                  </button>
                  <button className="text-red-600 hover:text-red-800" onClick={() => handleDelete(job.id)}>
                    <Trash2 size={18} />
                  </button>
                  {job.status !== 'completed' && (
                    <button className="text-green-700 hover:text-green-900" onClick={() => handleMarkCompleteConfirm(job.id)}>
                      <CheckCircle2 size={18} />
                    </button>
>>>>>>> dash
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-3 border-t border-gray-100 mt-3 flex-wrap">
                    <button
                      className="flex items-center gap-1 px-3 py-1.5 text-amber-600 hover:bg-amber-100 rounded-md transition"
                      onClick={() => { setEditingJob(job); setEditOpen(true); }}
                    >
                      <Pencil size={16} /> Edit
                    </button>
                    <button
                      className="flex items-center gap-1 px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-md transition"
                      onClick={() => handleDelete(job.id)}
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                    {job.status !== 'completed' && (
                      <button
                        className="flex items-center gap-1 px-3 py-1.5 text-green-700 hover:bg-green-50 rounded-md transition"
                        onClick={() => handleCompleteClick(job)}
                      >
                        <CheckCircle2 size={16} /> Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

<<<<<<< HEAD
      {/* Confirmation Modal */}
      {confirmOpen && (
        <ConfirmationModal
          message={confirmMessage}
          onConfirm={() => confirmAction && confirmAction()}
          onCancel={() => setConfirmOpen(false)}
        />
      )}

      {/* Combined Complete + Rate Vet Modal */}
      {completeConfirmOpen && completeJobId !== null && (
        <CompleteAndRateModal
          job={jobs.find(j => j.id === completeJobId) || null}
          onClose={() => setCompleteConfirmOpen(false)}
          onComplete={confirmMarkCompleteWithRating}
          loading={submittingRating}
        />
      )}

      {/* Existing Modals for Post/Edit Jobs */}
=======
      {/* Modals */}
>>>>>>> dash
      {open && (
        <Modal
          title="Post a Vet Job"
          onClose={() => setOpen(false)}
          onSubmit={postJob}
          loading={loading}
          error={error}
          defaultValues={editingJob}
<<<<<<< HEAD
          livestock={livestockList.map(item => item.animalType)}
=======
          livestock={livestockList.map(item => item.animalType)} // ✅ fixed
>>>>>>> dash
        />
      )}

      {editOpen && editingJob && (
        <Modal
          title="Update Vet Job"
          onClose={() => setEditOpen(false)}
          onSubmit={updateJob}
          loading={loading}
          error={error}
          defaultValues={editingJob}
<<<<<<< HEAD
          livestock={livestockList.map(item => item.animalType)}
        />
      )}
=======
          livestock={livestockList.map(item => item.animalType)} // ✅ fixed
        />
      )}

      {/* Confirmation Modals */}
      {confirmOpen && <ConfirmationModal message={confirmMessage} onConfirm={() => confirmAction && confirmAction()} onCancel={() => setConfirmOpen(false)} />}
      {completeConfirmOpen && <ConfirmationModal message="Are you sure you want to mark this job as completed?" onConfirm={confirmMarkComplete} onCancel={() => setCompleteConfirmOpen(false)} />}
>>>>>>> dash
    </main>
  );
}

<<<<<<< HEAD
// ConfirmationModal component for generic confirmations
function ConfirmationModal({
  message,
  onConfirm,
  onCancel,
}: {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
=======
/* ✅ Modal & ConfirmationModal remain unchanged */
function Modal({ title, onClose, onSubmit, loading, error, defaultValues, livestock = [] }: any) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-lg p-6 md:p-8 z-10">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
          <X size={20} />
        </button>
        <h3 className="text-2xl font-bold mb-4">{title}</h3>
        <form onSubmit={onSubmit} className="space-y-4">
          <input name="title" required defaultValue={defaultValues?.title || ''} placeholder="Job Title" className="w-full px-4 py-2 border rounded-md text-black" />
          <textarea name="description" required defaultValue={defaultValues?.description || ''} placeholder="Describe the issue" className="w-full h-28 px-4 py-2 border rounded-md resize-none text-black" />
          <div className="flex gap-4">
            <input name="location" required defaultValue={defaultValues?.location || ''} placeholder="Location" className="w-53 px-4 py-2 border rounded-md text-black" />
            <select name="animal" required defaultValue={defaultValues?.animal || ''} className="w-53 px-4 py-2 border rounded-md text-black bg-white">
              <option value="" disabled>Select Animal</option>
              {livestock.map((animal: string, i: number) => <option key={i} value={animal}>{animal}</option>)}
            </select>
          </div>
          <input name="contact" required type="tel" defaultValue={defaultValues?.contact || ''} placeholder="Contact Number" className="w-full px-4 py-2 border rounded-md text-black" />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100" disabled={loading}>Cancel</button>
            <button type="submit" disabled={loading} className="px-6 py-2 bg-green-800 text-white rounded-md hover:bg-green-700 flex items-center gap-2">{loading && <Loader2 size={16} className="animate-spin" />}Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ConfirmationModal({ message, onConfirm, onCancel }: any) {
>>>>>>> dash
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative w-full max-w-sm bg-white rounded-xl shadow-lg p-6 md:p-8 z-10">
        <p className="mb-6 text-gray-900 font-semibold text-lg">{message}</p>
        <div className="flex justify-end gap-4">
<<<<<<< HEAD
          <button
            onClick={onCancel}
            className="px-5 py-2 border rounded-md text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

// Modal for posting/editing jobs
function Modal({
  title,
  onClose,
  onSubmit,
  loading,
  error,
  defaultValues,
  livestock,
}: {
  title: string;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  loading: boolean;
  error: string;
  defaultValues: Job | null;
  livestock: string[];
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={onSubmit}
        className="relative w-full max-w-md bg-white rounded-xl shadow-lg p-6 md:p-8 z-10 space-y-4"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-bold mb-4">{title}</h2>

        <input
          type="text"
          name="title"
          placeholder="Job title"
          defaultValue={defaultValues?.title || ''}
          className="w-full p-3 border border-gray-300 rounded-md text-black"
          required
        />

        <textarea
          name="description"
          placeholder="Job description"
          defaultValue={defaultValues?.description || ''}
          className="w-full p-3 border border-gray-300 rounded-md resize-none text-black"
          rows={4}
          required
        />

        <input
          type="text"
          name="location"
          placeholder="Location"
          defaultValue={defaultValues?.location || ''}
          className="w-full p-3 border border-gray-300 rounded-md text-black"
          required
        />

        <select
          name="animal"
          defaultValue={defaultValues?.animal || ''}
          className="w-full p-3 border border-gray-300 rounded-md text-black"
          required
        >
          <option value="" disabled>
            Select animal type
          </option>
          {livestock.map((animalType) => (
            <option key={animalType} value={animalType}>
              {animalType}
            </option>
          ))}
        </select>

        <input
          type="text"
          name="contact"
          placeholder="Contact info"
          defaultValue={defaultValues?.contact || ''}
          className="w-full p-3 border border-gray-300 rounded-md text-black"
          required
        />

        {error && <p className="text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-amber-600 text-white p-3 rounded-md font-semibold hover:bg-amber-700 transition"
        >
          {loading ? <Loader2 size={20} className="mx-auto animate-spin" /> : 'Submit'}
        </button>
      </form>
    </div>
  );
}

// Combined modal for completing a job and rating the vet
function CompleteAndRateModal({
  job,
  onClose,
  onComplete,
  loading,
}: {
  job: Job | null;
  onClose: () => void;
  onComplete: (rating: number | null, comment: string) => Promise<boolean>;
  loading: boolean;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!job) return null;

  const hasVet = !!job.vet;

  const handleConfirm = async () => {
    if (hasVet && rating === 0) {
      toast.error('Please select a rating.');
      return;
    }
    setSubmitting(true);
    const success = await onComplete(job, hasVet ? rating : null, comment);
    setSubmitting(false);
    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-lg p-6 md:p-8 z-10">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
          disabled={loading || submitting}
        >
          <X size={20} />
        </button>

        <h3 className="text-2xl font-bold mb-4">Mark Job as Completed</h3>

        <p className="mb-4 text-gray-700">
          Are you sure you want to mark the job "<span className="font-semibold">{job.title}</span>" as completed?
        </p>

        {hasVet && (
          <>
            <h4 className="font-semibold mb-2">Rate Vet: {job.vet.name}</h4>
            <StarRating rating={rating} setRating={setRating} />
            <textarea
              placeholder="Leave a comment (optional)"
              className="w-full mt-3 p-3 border border-gray-300 rounded-md resize-none text-black"
              rows={4}
              value={comment}
              onChange={e => setComment(e.target.value)}
              disabled={loading || submitting}
            />
          </>
        )}

        <div className="flex justify-end gap-4 mt-6">
          <button
            onClick={onClose}
            className="px-5 py-2 border rounded-md text-gray-700 hover:bg-gray-100"
            disabled={loading || submitting}
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="px-6 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 flex items-center gap-2"
            disabled={loading || submitting || (hasVet && rating === 0)}
          >
            {(loading || submitting) && <Loader2 size={16} className="animate-spin" />}
            Confirm
          </button>
=======
          <button onClick={onCancel} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Confirm</button>
>>>>>>> dash
        </div>
      </div>
    </div>
  );
}

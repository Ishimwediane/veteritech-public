'use client';

import { useState, useEffect, FormEvent } from 'react';
import { X, Loader2, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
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
}

interface Livestock {
  animalType: string;
}

export default function HireVetPage() {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editingJob, setEditingJob] = useState<Job | undefined>(undefined);

  // Confirmation states
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);

  const [completeConfirmOpen, setCompleteConfirmOpen] = useState(false);
  const [completeJobId, setCompleteJobId] = useState<number | null>(null);

  const [livestockList, setLivestockList] = useState<Livestock[]>([]);

  // ✅ Toast helper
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
      showToast('Failed to fetch livestock.', 'error'); // ✅ fixed here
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

  // Mark Complete confirmation handler
  const handleMarkCompleteConfirm = (id: number) => {
    setCompleteJobId(id);
    setCompleteConfirmOpen(true);
  };

  const confirmMarkComplete = async () => {
    if (completeJobId === null) return;

    setCompleteConfirmOpen(false);
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch(`https://veteritech.onrender.com/jobs/jobs/${completeJobId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'completed' }),
      });

      if (!res.ok) {
        showToast('Failed to mark as complete.', 'error');
        return;
      }

      setJobs(jobs.map(job => (job.id === completeJobId ? { ...job, status: 'completed' } : job)));
      showToast('Job marked as completed.');
      setCompleteJobId(null);
    } catch (err) {
      console.error(err);
      showToast('Network error while marking job as complete.', 'error');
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
      setEditingJob(undefined);
      fetchJobs();
    } catch (err) {
      console.error(err);
      setError('Update failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
<main className="p-6 md:p-12 bg-gray-50 text-[#2d2f16] space-y-16 relative z-0">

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
          <div className="grid md:grid-cols-2 gap-4">
            {jobs.map(job => (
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
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modals */}
      {open && (
        <Modal
          title="Post a Vet Job"
          onClose={() => setOpen(false)}
          onSubmit={postJob}
          loading={loading}
          error={error}
          defaultValues={editingJob}
          livestock={livestockList.map(item => item.animalType)} // ✅ fixed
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
          livestock={livestockList.map(item => item.animalType)} // ✅ fixed
        />
      )}

      {/* Confirmation Modals */}
      {confirmOpen && <ConfirmationModal message={confirmMessage} onConfirm={() => confirmAction && confirmAction()} onCancel={() => setConfirmOpen(false)} />}
      {completeConfirmOpen && <ConfirmationModal message="Are you sure you want to mark this job as completed?" onConfirm={confirmMarkComplete} onCancel={() => setCompleteConfirmOpen(false)} />}
    </main>
  );
}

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
  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white p-6 rounded-lg shadow-lg max-w-sm w-full z-10">
        <h3 className="text-lg font-semibold mb-4">Confirm</h3>
        <p className="mb-6">{message}</p>
        <div className="flex justify-end gap-4">
          <button onClick={onCancel} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Confirm</button>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, FormEvent } from 'react';
import { X, Loader2, Pencil, Trash2, CheckCircle2, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

// --- INTERFACES ---
interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  animal: string;
  contact: string;
  status: string;
  assignedTo?: {
    id: number;
    name: string;
    specialisation: string;
    location: string;
  };
}

interface Livestock {
  animalType: string;
}

// Reusable Interactive Star Rating Component
const StarRating = ({ rating, setRating }: { rating: number; setRating: (val: number) => void }) => (
  <div className="flex space-x-1 mt-2">
    {[1, 2, 3, 4, 5].map((val) => (
      <Star
        key={val}
        className={`h-7 w-7 cursor-pointer transition-all duration-150 ease-in-out ${
          val <= rating 
            ? 'text-yellow-400 fill-yellow-400' 
            : 'text-gray-300 hover:text-yellow-300'
        }`}
        onClick={() => setRating(val)}
      />
    ))}
  </div>
);


export default function HireVetPage() {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editingJob, setEditingJob] = useState<Job | undefined>(undefined);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);

  const [completeConfirmOpen, setCompleteConfirmOpen] = useState(false);
  const [completeJobId, setCompleteJobId] = useState<number | null>(null);

  const [livestockList, setLivestockList] = useState<Livestock[]>([]);
  
  const [submittingRating, setSubmittingRating] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    type === 'success' ? toast.success(message) : toast.error(message);
  };

  const API_URL = 'https://veteritech.onrender.com/livestock/livestock';

  const fetchLivestock = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLivestockList(res.data.livestock || []);
    } catch (err) {
      showToast('Failed to fetch livestock.', 'error');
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

  const handleCompleteClick = (job: Job) => {
    setCompleteJobId(job.id);
    setCompleteConfirmOpen(true);
  };

  const confirmMarkCompleteWithRating = async (
    job: Job | null,
    rating: number | null,
    comment: string
  ) => {
    if (!job) return false;

    setSubmittingRating(true);

    if (job.assignedTo && rating && rating > 0) {
      try {
        const token = localStorage.getItem('authToken');
        
        await axios.post(
          'https://veteritech.onrender.com/vets/ratings',
          { 
            veterinarianId: job.assignedTo.id,
            rating, 
            comment 
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        showToast('Rating submitted successfully!');
      } catch (err: any) {
        showToast(err.response?.data?.message || 'Failed to submit rating.', 'error');
        setSubmittingRating(false);
        return false;
      }
    }

    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch(`https://veteritech.onrender.com/jobs/jobs/${job.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: 'completed' }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        showToast(errorData.message || 'Failed to mark as complete.', 'error');
        return false;
      }
      setJobs(jobs.map(j => (j.id === job.id ? { ...j, status: 'completed' } : j)));
      showToast('Job marked as completed.');
      setCompleteJobId(null);
      return true;
    } catch (err) {
      showToast('Network error while marking job as complete.', 'error');
      return false;
    } finally {
       setSubmittingRating(false);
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
        setLoading(false);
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
        setLoading(false);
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
    <main className="p-6 md:p-12 bg-gray-50 text-[#2d2f16] min-h-screen">

      {/* Hero */}
      <section className="bg-white rounded-xl shadow-md p-8 text-center mb-12">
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
      <section className="grid gap-6 md:grid-cols-3 mb-12">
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

      {/* Jobs Section */}
      <section className="space-y-6">
        <h2 className="text-3xl font-bold text-gray-800">Your Posted Vet Jobs</h2>

        {jobs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <p className="text-gray-500">No jobs posted yet.</p>
            <button
              onClick={() => setOpen(true)}
              className="mt-4 bg-amber-400 text-[#2d2f16] px-6 py-2 rounded-md font-semibold hover:bg-amber-500 transition"
            >
              Post Your First Job
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {jobs.map(job => (
              <div
                key={job.id}
                className="relative bg-white rounded-2xl shadow-md border border-gray-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
              >
                <span className={`absolute top-3 right-3 px-3 py-1 text-xs font-semibold rounded-full shadow-sm ${job.status === 'completed' ? 'bg-green-100 text-green-800' : job.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>
                  {job.status}
                </span>

                <div className="p-5 flex flex-col gap-3">
                  <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{job.description}</p>
                  <div className="space-y-1 text-sm text-gray-700 mt-2">
                    <p>📍 <span className="font-medium">{job.location}</span></p>
                    <p>🐄 <span className="font-medium">{job.animal}</span></p>
                    <p>📞 <span className="font-medium">{job.contact}</span></p>
                  </div>

                  {job.assignedTo && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-md border border-blue-200">
                      <p className="font-semibold text-blue-800">Assigned Vet: {job.assignedTo.name}</p>
                      <p className="text-sm text-blue-700">Specialization: {job.assignedTo.specialisation}</p>
                      <p className="text-sm text-blue-700">Location: {job.assignedTo.location}</p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-3 border-t border-gray-100 mt-3 flex-wrap">
                    <button className="flex items-center gap-1 px-3 py-1.5 text-sm text-amber-600 hover:bg-amber-100 rounded-md transition" onClick={() => { setEditingJob(job); setEditOpen(true); }}>
                      <Pencil size={14} /> Edit
                    </button>
                    <button className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-md transition" onClick={() => handleDelete(job.id)}>
                      <Trash2 size={14} /> Delete
                    </button>
                    {job.status !== 'completed' && job.assignedTo && (
                      <button className="flex items-center gap-1 px-3 py-1.5 text-sm text-green-700 hover:bg-green-50 rounded-md transition" onClick={() => handleCompleteClick(job)}>
                        <CheckCircle2 size={14} /> Mark as Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* --- MODALS --- */}

      {confirmOpen && (
        <ConfirmationModal
          message={confirmMessage}
          onConfirm={() => confirmAction && confirmAction()}
          onCancel={() => setConfirmOpen(false)}
        />
      )}

      {completeConfirmOpen && completeJobId !== null && (
        <CompleteAndRateModal
          job={jobs.find(j => j.id === completeJobId) || null}
          onClose={() => setCompleteJobId(null)}
          onComplete={confirmMarkCompleteWithRating}
          loading={submittingRating}
        />
      )}

      {open && (
        <Modal
          title="Post a Vet Job"
          onClose={() => setOpen(false)}
          onSubmit={postJob}
          loading={loading}
          error={error}
          defaultValues={null}
          livestock={livestockList.map(item => item.animalType)}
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
          livestock={livestockList.map(item => item.animalType)}
        />
      )}
    </main>
  );
}

// --- SUB-COMPONENTS ---

function ConfirmationModal({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void; }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative w-full max-w-sm bg-white rounded-xl shadow-lg p-6 md:p-8 z-10">
        <p className="mb-6 text-gray-900 font-semibold text-lg">{message}</p>
        <div className="flex justify-end gap-4">
          <button onClick={onCancel} className="px-5 py-2 border rounded-md text-gray-700 hover:bg-gray-100">Cancel</button>
          <button onClick={onConfirm} className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Confirm</button>
        </div>
      </div>
    </div>
  );
}

function Modal({ title, onClose, onSubmit, loading, error, defaultValues, livestock }: { title: string; onClose: () => void; onSubmit: (e: FormEvent) => void; loading: boolean; error: string; defaultValues: Job | null; livestock: string[]; }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <form onSubmit={onSubmit} className="relative w-full max-w-md bg-white rounded-xl shadow-lg p-6 md:p-8 z-10 space-y-4">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"><X size={20} /></button>
        <h2 className="text-2xl font-bold mb-4">{title}</h2>
        <input type="text" name="title" placeholder="Job title" defaultValue={defaultValues?.title || ''} className="w-full p-3 border border-gray-300 rounded-md text-black" required />
        <textarea name="description" placeholder="Job description" defaultValue={defaultValues?.description || ''} className="w-full p-3 border border-gray-300 rounded-md resize-none text-black" rows={4} required></textarea>
        <input type="text" name="location" placeholder="Location" defaultValue={defaultValues?.location || ''} className="w-full p-3 border border-gray-300 rounded-md text-black" required />
        <select name="animal" defaultValue={defaultValues?.animal || ''} className="w-full p-3 border border-gray-300 rounded-md text-black" required>
          <option value="" disabled>Select animal type</option>
          {livestock.map((animalType) => (<option key={animalType} value={animalType}>{animalType}</option>))}
        </select>
        <input type="text" name="contact" placeholder="Contact info" defaultValue={defaultValues?.contact || ''} className="w-full p-3 border border-gray-300 rounded-md text-black" required />
        {error && <p className="text-red-600">{error}</p>}
        <button type="submit" disabled={loading} className="w-full bg-amber-600 text-white p-3 rounded-md font-semibold hover:bg-amber-700 transition">
          {loading ? <Loader2 size={20} className="mx-auto animate-spin" /> : 'Submit'}
        </button>
      </form>
    </div>
  );
}

function CompleteAndRateModal({ job, onClose, onComplete, loading }: { job: Job | null; onClose: () => void; onComplete: (job: Job, rating: number | null, comment: string) => Promise<boolean>; loading: boolean; }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!job) return null;

  const hasVet = !!job.assignedTo;

  const handleConfirm = async () => {
    if (hasVet && rating === 0) {
      toast.error('Please select a rating to continue.');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-lg p-6 md:p-8 z-10">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700" disabled={loading || submitting}><X size={20} /></button>
        <h3 className="text-2xl font-bold mb-4">Mark Job as Completed</h3>
        <p className="mb-4 text-gray-700">Are you sure you want to mark the job "<span className="font-semibold">{job.title}</span>" as completed?</p>
        
        {hasVet && (
          <div className='mt-6 border-t pt-6'>
            <h4 className="font-semibold mb-1 text-gray-800">Rate Vet: {job.assignedTo?.name}</h4>
            <p className="text-sm text-gray-500 mb-3">Your feedback helps the community.</p>
            <StarRating rating={rating} setRating={setRating} />
            {/* --- THIS IS THE FIX --- */}
            <textarea 
              placeholder="Leave a comment (optional)" 
              className="w-full mt-4 p-3 border border-gray-300 rounded-md resize-none text-black" 
              rows={3} 
              value={comment} 
              onChange={e => setComment(e.target.value)} 
              disabled={loading || submitting}
            ></textarea>
          </div>
        )}

        <div className="flex justify-end gap-4 mt-6">
          <button onClick={onClose} className="px-5 py-2 border rounded-md text-gray-700 hover:bg-gray-100" disabled={loading || submitting}>Cancel</button>
          <button onClick={handleConfirm} className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-2 disabled:opacity-60" disabled={loading || submitting || (hasVet && rating === 0)}>
            {(loading || submitting) && <Loader2 size={16} className="animate-spin" />}
            Confirm Completion
          </button>
        </div>
      </div>
    </div>
  );
}
"use client";
import React, { useEffect, useState } from "react";
import { MoreVertical, Pencil, Trash2, X } from 'lucide-react';
import Sidebar from '../../components/Sidebar';

const JOBS_API = "https://veteritech.onrender.com/jobs";

interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  contact: string;
  animal: string;
  status?: string;
  postedBy?: any;
}

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    contact: "",
    animal: "",
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [editJob, setEditJob] = useState<Job | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [search, setSearch] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("authToken");
      let url = `${JOBS_API}/jobs`;
      if (filter === 'pending') url = `${JOBS_API}/pendingjobs`;
      if (filter === 'completed') url = `${JOBS_API}/completedjobs`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to fetch jobs");
      setJobs(data.jobs || []);
    } catch (err: any) {
      setError(err.message || "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [filter]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError("");
    setFormSuccess("");
    try {
      const token = localStorage.getItem("authToken");
      const res = await fetch(`${JOBS_API}/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to post job");
      setFormSuccess("Job posted successfully!");
      setForm({ title: "", description: "", location: "", contact: "", animal: "" });
      setShowForm(false);
      fetchJobs();
    } catch (err: any) {
      setFormError(err.message || "Failed to post job");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteJob = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('authToken');
      const res = await fetch(`${JOBS_API}/jobs/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to delete job');
      setJobs(jobs.filter((j) => j.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete job');
    } finally {
      setLoading(false);
      setMenuOpenId(null);
    }
  };

  const openEditModal = (job: Job) => {
    setEditJob(job);
    setEditError('');
    setEditSuccess('');
    setIsEditModalOpen(true);
    setMenuOpenId(null);
  };

  const handleEditJob = async () => {
    if (!editJob) return;
    setEditLoading(true);
    setEditError('');
    setEditSuccess('');
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch(`${JOBS_API}/jobs/${editJob.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editJob.title,
          description: editJob.description,
          location: editJob.location,
          contact: editJob.contact,
          animal: editJob.animal,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to update job');
      setJobs(jobs.map((j) => (j.id === editJob.id ? { ...j, ...editJob } : j)));
      setEditSuccess('Job updated successfully!');
      setTimeout(() => {
        setIsEditModalOpen(false);
        setEditSuccess('');
      }, 1200);
    } catch (err: any) {
      setEditError(err.message || 'Failed to update job');
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col w-full p-4 lg:p-6 overflow-y-auto">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <h2 className="text-xl lg:text-2xl font-bold text-green-900 pl-8 lg:pl-0">All Jobs</h2>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              placeholder="Search jobs..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="border rounded-lg px-3 py-2 text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700"
            />
            <select
              value={filter}
              onChange={e => setFilter(e.target.value as 'all' | 'pending' | 'completed')}
              className="border rounded-lg px-3 py-2 text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700"
            >
              <option value="all">All Jobs</option>
              <option value="pending">Pending Jobs</option>
              <option value="completed">Completed Jobs</option>
            </select>
            <button
              className="bg-green-800 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? "Cancel" : "+ Post Job"}
            </button>
          </div>
        </div>
        {showForm && (
          <form onSubmit={handlePostJob} className="bg-white p-4 lg:p-6 rounded-lg shadow-lg mb-6 lg:mb-8 grid gap-4 max-w-xl">
            <input
              name="title"
              value={form.title}
              onChange={handleFormChange}
              placeholder="Job Title"
              className="p-2 border rounded text-gray-800"
              required
            />
            <textarea
              name="description"
              value={form.description}
              onChange={handleFormChange}
              placeholder="Description"
              className="p-2 border rounded text-gray-800"
              required
            />
            <input
              name="location"
              value={form.location}
              onChange={handleFormChange}
              placeholder="Location"
              className="p-2 border rounded text-gray-800"
              required
            />
            <input
              name="contact"
              value={form.contact}
              onChange={handleFormChange}
              placeholder="Contact Info"
              className="p-2 border rounded text-gray-800"
              required
            />
            <input
              name="animal"
              value={form.animal}
              onChange={handleFormChange}
              placeholder="Animal Type"
              className="p-2 border rounded text-gray-800"
              required
            />
            <button
              type="submit"
              className="bg-green-800 text-white px-4 lg:px-6 py-2 rounded-lg hover:bg-green-700"
              disabled={formLoading}
            >
              {formLoading ? "Posting..." : "Post Job"}
            </button>
            {formError && <p className="text-red-600 font-medium">{formError}</p>}
            {formSuccess && <p className="text-green-700 font-medium">{formSuccess}</p>}
          </form>
        )}
        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-lg">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
              <span className="ml-3 text-gray-600">Loading jobs...</span>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-600 font-medium">{error}</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No jobs found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
              {jobs
                .filter(job =>
                  job.title.toLowerCase().includes(search.toLowerCase()) ||
                  job.description.toLowerCase().includes(search.toLowerCase())
                )
                .map((job) => (
                <div key={job.id} className="bg-gray-50 rounded-xl shadow p-4 lg:p-5 flex flex-col relative border border-gray-200">
                  <div className="absolute top-2 right-2 z-10">
                    <button
                      onClick={() => setMenuOpenId(menuOpenId === job.id ? null : job.id)}
                      className="p-1 rounded-full hover:bg-green-100 text-green-700"
                      title="Options"
                    >
                      <MoreVertical size={20} />
                    </button>
                    {menuOpenId === job.id && (
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-36 bg-white rounded-md shadow-lg py-2 z-50 border border-gray-200">
                        <button
                          className="block w-full text-left px-4 py-2 text-sm hover:bg-green-50 text-green-900"
                          onClick={() => openEditModal(job)}
                        >
                          Edit
                        </button>
                        <button
                          className="block w-full text-left px-4 py-2 text-sm hover:bg-red-50 text-red-700"
                          onClick={() => handleDeleteJob(job.id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="font-bold text-green-900 text-lg mb-1">{job.title}</div>
                  <div className="text-gray-700 mb-1">{job.description}</div>
                  <div className="text-sm mb-1"><span className="font-medium">Location:</span> {job.location}</div>
                  <div className="text-sm mb-1"><span className="font-medium">Contact:</span> {job.contact}</div>
                  <div className="text-sm mb-1"><span className="font-medium">Animal:</span> {job.animal}</div>
                  <div className="text-sm mb-1"><span className="font-medium">Status:</span> {job.status || "pending"}</div>
                  {job.postedBy && (
                    <div className="text-xs text-gray-400 mt-2">Posted by: {job.postedBy.name || job.postedBy.email || job.postedBy.id}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
          {/* Edit Modal */}
          {isEditModalOpen && editJob && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg relative">
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
                <h3 className="text-xl font-semibold mb-4 text-green-800">Edit Job</h3>
                <div className="grid gap-4">
                  <input
                    type="text"
                    placeholder="Job Title"
                    value={editJob.title}
                    onChange={(e) => setEditJob({ ...editJob, title: e.target.value })}
                    className="p-2 border rounded text-gray-800"
                  />
                  <textarea
                    placeholder="Description"
                    value={editJob.description}
                    onChange={(e) => setEditJob({ ...editJob, description: e.target.value })}
                    className="p-2 border rounded text-gray-800"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={editJob.location}
                    onChange={(e) => setEditJob({ ...editJob, location: e.target.value })}
                    className="p-2 border rounded text-gray-800"
                  />
                  <input
                    type="text"
                    placeholder="Contact Info"
                    value={editJob.contact}
                    onChange={(e) => setEditJob({ ...editJob, contact: e.target.value })}
                    className="p-2 border rounded text-gray-800"
                  />
                  <input
                    type="text"
                    placeholder="Animal Type"
                    value={editJob.animal}
                    onChange={(e) => setEditJob({ ...editJob, animal: e.target.value })}
                    className="p-2 border rounded text-gray-800"
                  />
                </div>
                <button
                  onClick={handleEditJob}
                  className="mt-4 bg-green-800 text-white px-6 py-2 rounded hover:bg-green-700 flex items-center gap-2"
                  disabled={editLoading}
                >
                  {editLoading ? 'Saving...' : 'Save Changes'}
                </button>
                {editError && <p className="mt-4 text-red-600 font-medium">{editError}</p>}
                {editSuccess && <p className="mt-4 text-green-700 font-medium">{editSuccess}</p>}
              </div>
            </div>
          )}
      </div>
    </div>
  );
} 
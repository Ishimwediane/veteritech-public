'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import { MoreVertical, X, Plus, Search, Filter, User, CheckCircle, Clock, Send, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';

// Define the Job interface at the top level for clarity
interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  contact: string;
  animal: string;
  status: string;
  postedBy: {
    id: number;
    name: string;
    email: string;
  };
  // FIX #1: Add the optional `assignedTo` property to prevent type errors in JSX.
  assignedTo?: {
    id: number;
    name: string;
    email?: string;
  };
}

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]); // It's good practice to type your state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  
  const [statusFilter, setStatusFilter] = useState('all');
  const [showMyJobs, setShowMyJobs] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const [modalType, setModalType] = useState<'edit' | 'assign' | 'confirm' | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const [isAddMode, setIsAddMode] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  
  const [allVets, setAllVets] = useState<any[]>([]); // Consider creating a Vet interface
  const [selectedVetId, setSelectedVetId] = useState('');
  const [selectedVetName, setSelectedVetName] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);

  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  // FIX #2: Explicitly type the state to clarify it can be a number or null.
  const [adminUserId, setAdminUserId] = useState<number | null>(null);
  
  const baseUrl = 'https://veteritech.onrender.com';

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            setAdminUserId(payload.id);
        } catch (e) {
            console.error('Failed to parse auth token:', e);
        }
    }
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('authToken');
      if (!token) throw new Error('Authentication required.');
      const res = await fetch(`${baseUrl}/jobs/admin/jobs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to fetch jobs');
      setJobs(data.jobs || []);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load jobs');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Correctly define the type for the 'type' parameter
  type ModalTypeParam = 'edit' | 'assign';

  const openModal = (type: ModalTypeParam, job: Job | null = null) => {
    if (type === 'edit') {
      setIsAddMode(!job);
      setSelectedJob(job || { 
        id: 0, 
        title: '', 
        description: '', 
        location: '', 
        contact: '', 
        animal: '', 
        status: 'pending', 
        // FIX #3: Provide a fallback of 0 for adminUserId to satisfy the 'number' type.
        postedBy: { id: adminUserId || 0, name: 'Admin', email: '' } 
      });
    } else if (type === 'assign') {
      setSelectedJob(job);
      setSelectedVetId('');
      setSelectedVetName('');
      fetchAllVeterinarians();
    }
    setModalType(type);
    setFormError('');
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedJob(null);
    setMenuOpenId(null);
    setSelectedVetId('');
    setSelectedVetName('');
  };
  
  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedJob) return;

    setFormLoading(true);
    setFormError('');
    try {
      const token = localStorage.getItem('authToken');
      const url = isAddMode ? `${baseUrl}/jobs/jobs` : `${baseUrl}/jobs/jobs/${selectedJob.id}`;
      const method = isAddMode ? 'POST' : 'PUT';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(selectedJob),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to save job');
      
      toast.success(`Job ${isAddMode ? 'posted' : 'updated'} successfully!`);
      closeModal();
      fetchJobs();
    } catch (err) {
      setFormError((err as Error).message || 'Failed to save job');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteJob = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch(`${baseUrl}/jobs/jobs/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message || 'Failed to delete job');
      }
      toast.success('Job deleted successfully.');
      fetchJobs();
    } catch (err) {
      toast.error((err as Error).message || 'Failed to delete job');
    } finally {
      setMenuOpenId(null);
    }
  };

  const fetchAllVeterinarians = async () => {
    try {
        const token = localStorage.getItem('authToken');
        const res = await fetch(`${baseUrl}/users/users`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || 'Failed to fetch veterinarians');
        const allUsers = data.data.users || data.data;
        const vets = allUsers.filter((user: any) => user.role === 'veterinarian');
        setAllVets(vets);
    } catch (err) {
        toast.error((err as Error).message || 'Could not load vets.');
    }
  };

  const handleVetSelection = (vetId: string) => {
    const selectedVet = allVets.find(vet => vet.id.toString() === vetId);
    if (selectedVet) {
      setSelectedVetId(vetId);
      setSelectedVetName(selectedVet.name);
      setModalType('confirm');
    }
  };

  const confirmAssignment = async () => {
    if (!selectedJob || !selectedVetId) return;

    const vetId = parseInt(selectedVetId, 10);
    setAssignLoading(true);
    try {
        const token = localStorage.getItem('authToken');
        const res = await fetch(`${baseUrl}/jobs/jobs/${selectedJob.id}/assign-vet?vetId=${vetId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || 'Failed to assign vet');
        toast.success('Veterinarian assigned successfully!');
        closeModal();
        fetchJobs();
    } catch (err) {
        toast.error((err as Error).message);
    } finally {
        setAssignLoading(false);
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(search.toLowerCase()) || 
                         job.description.toLowerCase().includes(search.toLowerCase()) || 
                         job.animal.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
    const matchesOwner = !showMyJobs || job.postedBy.id === adminUserId;
    return matchesSearch && matchesStatus && matchesOwner;
  });
  
  const getStatusChip = (status: string) => {
    const chipClasses: { [key: string]: string } = {
      pending: 'flex items-center gap-1.5 text-xs font-medium text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full',
      assigned: 'flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full',
      completed: 'flex items-center gap-1.5 text-xs font-medium text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full'
    };
    
    const icons: { [key: string]: React.ReactNode } = {
      pending: <Clock size={12} />,
      assigned: <User size={12} />,
      completed: <CheckCircle size={12} />
    };
    
    if (!chipClasses[status]) return null;
    
    return (
      <div className={chipClasses[status]}>
        {icons[status]} {status.charAt(0).toUpperCase() + status.slice(1)}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col w-full">
        {/* Top Navbar with Harassment Report Title */}
        <div className="bg-white shadow px-4 lg:px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3 pl-8 lg:pl-0">
            <AlertTriangle className="text-green-700" size={28} />
            <h2 className="text-xl lg:text-2xl font-bold text-green-700">Job Management</h2>
          </div>
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 w-full lg:w-auto">
            <div className="flex gap-2 w-full lg:w-auto">
                <div className="relative flex-1 lg:flex-initial">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input 
                      type="text" 
                      placeholder="Search title, animal..." 
                      value={search} 
                      onChange={e => setSearch(e.target.value)} 
                      className="w-full lg:w-64 pl-10 pr-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700" 
                    />
                </div>
                <button 
                  onClick={() => setShowFilters(!showFilters)} 
                  className="lg:hidden flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                >
                  <Filter size={16} /> Filters
                </button>
            </div>
            <div className={`flex flex-col sm:flex-row gap-3 ${showFilters ? 'flex' : 'hidden lg:flex'}`}>
                <select 
                  value={statusFilter} 
                  onChange={e => setStatusFilter(e.target.value)} 
                  className="px-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700"
                >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="assigned">Assigned</option>
                    <option value="completed">Completed</option>
                </select>
                <label className="flex items-center gap-2 px-4 py-2 border rounded-lg cursor-pointer bg-white hover:bg-gray-50">
                  <input 
                    type="checkbox" 
                    checked={showMyJobs} 
                    onChange={e => setShowMyJobs(e.target.checked)} 
                    className="h-4 w-4 rounded" 
                  /> 
                  <span className="text-sm font-medium text-green-900">My Posts Only</span>
                </label>
            </div>
            <button 
              onClick={() => openModal('edit')} 
              className="bg-green-800 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              <span className="hidden sm:inline">Post Job</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 lg:p-6 overflow-y-auto flex-1">
          <div className="bg-white p-4 lg:p-6 rounded-lg min-h-[300px]">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                <span className="ml-3 text-gray-600">Loading jobs...</span>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-600 font-medium">{error}</p>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">No jobs found matching your criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                {filteredJobs.map((job) => (
                  <div key={job.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 border border-gray-200 p-4 lg:p-5 flex flex-col relative">
                    <div className="absolute top-2 right-2 z-10">
                      <button 
                        onClick={() => setMenuOpenId(menuOpenId === job.id ? null : job.id)} 
                        className="p-1 rounded-full hover:bg-green-100 text-green-700" 
                        title="Options"
                      >
                        <MoreVertical size={20} />
                      </button>
                      {menuOpenId === job.id && (
                        <div className="absolute right-0 mt-2 w-36 bg-white rounded-md shadow-lg py-2 z-50 border border-gray-200">
                          <button 
                            onClick={() => { setMenuOpenId(null); openModal('edit', job); }} 
                            className="block w-full text-left px-4 py-2 text-sm hover:bg-green-50 text-green-900"
                          >
                            Edit
                          </button>
                          <button 
                            onClick={() => { setMenuOpenId(null); handleDeleteJob(job.id); }} 
                            className="block w-full text-left px-4 py-2 text-sm hover:bg-red-50 text-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-green-900 text-lg pr-8">{job.title}</h3>
                        {getStatusChip(job.status)}
                    </div>
                    <p className="text-gray-600 text-sm mb-3 flex-grow">{job.description}</p>
                    <div className="text-sm space-y-1 py-3 border-t border-b border-gray-100">
                        <p><span className="font-medium text-gray-500 w-20 inline-block">Animal:</span> {job.animal}</p>
                        <p><span className="font-medium text-gray-500 w-20 inline-block">Location:</span> {job.location}</p>
                        <p><span className="font-medium text-gray-500 w-20 inline-block">Contact:</span> {job.contact}</p>
                    </div>
                    <div className="text-xs text-gray-500 mt-3">
                        <p>Posted by: {job.postedBy.name}</p>
                        {job.assignedTo && <p>Assigned to: {job.assignedTo.name}</p>}
                    </div>
                    {job.status === 'pending' && (
                        <button 
                          onClick={() => openModal('assign', job)} 
                          className="mt-4 w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 flex items-center justify-center gap-2 text-sm font-semibold"
                        >
                            <Send size={14} /> Assign Veterinarian
                        </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Edit/Add Modal */}
        {modalType === 'edit' && selectedJob && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
            <form onSubmit={handleFormSubmit} className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg relative max-h-[90vh] overflow-y-auto">
              <button type="button" onClick={closeModal} className="absolute top-3 right-3 text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
              <h3 className="text-xl font-semibold mb-4 text-green-800">
                {isAddMode ? 'Post New Job' : 'Edit Job'}
              </h3>
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Job Title" 
                  value={selectedJob.title} 
                  onChange={(e) => setSelectedJob({ ...selectedJob, title: e.target.value })} 
                  className="w-full p-2 border rounded-md text-gray-800" 
                  required 
                />
                <textarea 
                  placeholder="Description" 
                  value={selectedJob.description} 
                  onChange={(e) => setSelectedJob({ ...selectedJob, description: e.target.value })} 
                  className="w-full p-2 border rounded-md text-gray-800 h-24" 
                  required 
                />
                <input 
                  type="text" 
                  placeholder="Location" 
                  value={selectedJob.location} 
                  onChange={(e) => setSelectedJob({ ...selectedJob, location: e.target.value })} 
                  className="w-full p-2 border rounded-md text-gray-800" 
                  required 
                />
                <input 
                  type="text" 
                  placeholder="Contact Info" 
                  value={selectedJob.contact} 
                  onChange={(e) => setSelectedJob({ ...selectedJob, contact: e.target.value })} 
                  className="w-full p-2 border rounded-md text-gray-800" 
                  required 
                />
                <input 
                  type="text" 
                  placeholder="Animal Type" 
                  value={selectedJob.animal} 
                  onChange={(e) => setSelectedJob({ ...selectedJob, animal: e.target.value })} 
                  className="w-full p-2 border rounded-md text-gray-800" 
                  required 
                />
              </div>
              {formError && <p className="mt-4 text-red-600 font-medium text-sm">{formError}</p>}
              <div className="flex gap-4 mt-6">
                <button 
                  type="button" 
                  onClick={closeModal} 
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 bg-green-700 text-white py-2 rounded-md hover:bg-green-800 disabled:opacity-50" 
                  disabled={formLoading}
                >
                  {formLoading ? 'Saving...' : 'Save Job'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Vet Selection Modal */}
        {modalType === 'assign' && selectedJob && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
                <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md relative">
                    <button 
                      type="button" 
                      onClick={closeModal} 
                      className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <X size={20} />
                    </button>
                    
                    <div className="text-center mb-6">
                        <div className="mx-auto flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-4">
                            <User className="w-6 h-6 text-green-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Assign Veterinarian</h3>
                        <p className="text-sm text-gray-600">
                            Select a veterinarian for: <span className="font-medium text-green-700">"{selectedJob.title}"</span>
                        </p>
                    </div>
                    
                    <div className="space-y-4">
                        <select
                            value={selectedVetId}
                            onChange={(e) => handleVetSelection(e.target.value)}
                            className="w-full p-4 border-2 border-gray-200 rounded-lg text-gray-800 bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors appearance-none cursor-pointer"
                            style={{
                                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                                backgroundPosition: 'right 12px center',
                                backgroundRepeat: 'no-repeat',
                                backgroundSize: '16px'
                            }}
                        >
                            <option value="" disabled>Choose a Veterinarian...</option>
                            {allVets.length > 0 ? (
                                allVets.map(vet => (
                                    <option key={vet.id} value={vet.id}>
                                        Dr. {vet.name} - {vet.specialization || 'General Practice'}
                                    </option>
                                ))
                            ) : (
                                <option disabled>Loading veterinarians...</option>
                            )}
                        </select>
                        
                        <div className="flex gap-3 mt-6">
                            <button 
                                onClick={closeModal}
                                className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Confirmation Modal */}
        {modalType === 'confirm' && selectedJob && selectedVetName && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
                <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md relative">
                    <div className="text-center">
                        <div className="mx-auto flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-4">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Assignment</h3>
                        <div className="text-sm text-gray-600 mb-6 space-y-2">
                            <p><span className="font-medium">Job:</span> {selectedJob.title}</p>
                            <p><span className="font-medium">Veterinarian:</span> Dr. {selectedVetName}</p>
                            <p className="text-xs text-gray-500 mt-3">Are you sure you want to assign this job?</p>
                        </div>
                        
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setModalType('assign')}
                                className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                            >
                                Back
                            </button>
                            <button 
                                onClick={confirmAssignment}
                                disabled={assignLoading}
                                className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {assignLoading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Assigning...
                                    </span>
                                ) : (
                                    'Confirm Assignment'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}
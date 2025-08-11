'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import {
  Star,
  X,
  Search,
  Filter,
  FileText,
  Briefcase,
  AlertTriangle,
  Book,
  GraduationCap,
  Award,
  MoreVertical,
  Plus,
} from 'lucide-react';

// --- TYPE DEFINITIONS ---
interface VetRating {
  id: number; rating: number; comment?: string; createdAt: string; farmer: { id: number; name: string; email: string; };
}
interface Job {
  id: number; title: string; status: 'pending' | 'assigned' | 'completed'; postedBy: { id: number; name: string; }; animal: string; assignedTo?: { id: number; name: string; };
}
interface UserReport {
  id: number; reason: string; description?: string; status: 'pending' | 'resolved' | 'dismissed'; createdAt: string; reporter: { id: number; name: string; }; reportedUser: { id: number; name: string; };
}
interface ParsedCVData {
  bio?: string; summary?: string; skills?: string[]; experience?: { title: string; company: string; startDate: string; endDate: string; description: string; }[]; education?: { degree: string; institution: string; year: string; }[]; certificates?: { name: string; issuer: string; year: string; }[]; parsedData?: ParsedCVData;
}
interface CV {
  id: number; fileUrl: string; parsedData?: ParsedCVData;
}
interface Veterinarian {
  id: number; name: string; email: string; role: string; isActive?: boolean; isVerified?: boolean; specialization?: string; availability?: string; avgRating?: number; ratings?: VetRating[]; assignedJobs?: Job[]; reports?: UserReport[]; cv?: CV | null;
}

// --- MAIN COMPONENT ---
export default function VeterinariansPage() {
  const [veterinarians, setVeterinarians] = useState<Veterinarian[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const [selectedVet, setSelectedVet] = useState<Veterinarian | null>(null);
  const [modalType, setModalType] = useState<'ratings' | 'jobs' | 'reports' | 'cv' | 'edit' | null>(null);
  const [isAddMode, setIsAddMode] = useState(false);
  const [editVet, setEditVet] = useState<Partial<Veterinarian> | null>(null);
  const [password, setPassword] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  const baseUrl = 'https://veteritech.onrender.com';

  const fetchVeterinarians = async () => {
    try {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('authToken');
        if (!token) {
          setError('⚠️ You must be logged in as an admin to view this page.');
          setLoading(false);
          return;
        }
  
        const [usersResponse, jobsResponse, reportsResponse] = await Promise.all([
          fetch(`${baseUrl}/users/users`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${baseUrl}/jobs/admin/jobs`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${baseUrl}/users/admin/userreports`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        
        const usersResult = await usersResponse.json();
        if (!usersResponse.ok || !usersResult.success) throw new Error(usersResult.message || 'Failed to fetch users');
        const allUsers: any[] = usersResult.data.users || usersResult.data;
        
        // FIX #1: Add an explicit type to the `vets` constant.
        const vets: Veterinarian[] = allUsers.filter((user) => user.role === 'veterinarian');
  
        const jobsResult = await jobsResponse.json();
        const reportsResult = await reportsResponse.json();
        const allJobs: Job[] = jobsResult?.jobs ?? [];
        const allReports: UserReport[] = reportsResult?.reports ?? [];
        
        // The error is now fixed because TypeScript knows `vet` is a Veterinarian.
        const vetDetailPromises = vets.map(vet => {
          return Promise.allSettled([
            fetch(`${baseUrl}/vets/${vet.id}/ratings`, { headers: { Authorization: `Bearer ${token}` } }),
            fetch(`${baseUrl}/vets/${vet.id}/ratings/average`, { headers: { Authorization: `Bearer ${token}` } }),
            // FIX #2: Corrected the CV fetch URL.
            fetch(`${baseUrl}/cv/user/${vet.id}/cv`, { headers: { Authorization: `Bearer ${token}` } })
          ]);
        });
  
        const allVetDetailResults = await Promise.all(vetDetailPromises);
  
        const vetsWithDetails = await Promise.all(allVetDetailResults.map(async (resultSet, index) => {
          const vet = vets[index];
          let ratings: VetRating[] = [], avgRating = 0, cv: CV | null = null;
  
          const [ratingsResult, avgResult, cvResult] = resultSet;
  
          if (ratingsResult.status === 'fulfilled' && ratingsResult.value.ok) {
            const data = await ratingsResult.value.json();
            ratings = data.success ? data.ratings : [];
          }
  
          if (avgResult.status === 'fulfilled' && avgResult.value.ok) {
            const data = await avgResult.value.json();
            avgRating = data.success ? data.avgRating : 0;
          }
  
          if (cvResult.status === 'fulfilled' && cvResult.value.ok) {
            const data = await cvResult.value.json();
            cv = data.success ? data.data : null;
          }
          
          return { ...vet, ratings, avgRating, cv };
        }));
        
        const finalVetsData = vetsWithDetails.map(vet => ({
          ...vet,
          assignedJobs: allJobs.filter(job => job.assignedTo?.id === vet.id),
          reports: allReports.filter(report => report.reportedUser.id === vet.id),
        }));
        
        setVeterinarians(finalVetsData);
      } catch (err: any) {
        console.error("Failed to fetch data:", err);
        setError(err.message || '❌ Failed to load veterinarian data.');
      } finally {
        setLoading(false);
      }
  };

  useEffect(() => {
    fetchVeterinarians();
  }, []);
  
  const openAddModal = () => {
    setIsAddMode(true);
    setEditVet({ name: '', email: '', role: 'veterinarian', isActive: true, isVerified: false, specialization: '', availability: '' });
    setPassword('');
    setEditError('');
    setEditSuccess('');
    setModalType('edit');
  };
  
  const openEditModal = (vet: Veterinarian) => {
    setIsAddMode(false);
    setEditVet(vet);
    setPassword('');
    setEditError('');
    setEditSuccess('');
    setModalType('edit');
  };

  const handleEditVet = async () => {
    if (!editVet) return;
    const payload: any = { name: editVet.name, email: editVet.email, role: editVet.role, isActive: editVet.isActive, isVerified: editVet.isVerified, specialization: editVet.specialization, availability: editVet.availability };
    if (password) payload.password = password;
    setEditLoading(true);
    setEditError('');
    setEditSuccess('');
    try {
      const token = localStorage.getItem('authToken');
      const url = isAddMode ? `${baseUrl}/users/admin/users` : `${baseUrl}/users/admin/users/${editVet.id}`;
      const method = isAddMode ? 'POST' : 'PUT';
      const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Failed to save veterinarian');
      setEditSuccess(isAddMode ? 'Veterinarian added successfully!' : 'Veterinarian updated successfully!');
      fetchVeterinarians();
      setTimeout(() => { closeModal(); setEditSuccess(''); }, 1500);
    } catch (err: any) {
      setEditError(err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteVet = async (id: number) => {
    if (!confirm('Are you sure you want to delete this veterinarian? This action cannot be undone.')) return;
    setActionLoadingId(id);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${baseUrl}/users/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Failed to delete veterinarian');
      fetchVeterinarians();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleStatus = async (id: number, isActive: boolean) => {
    setActionLoadingId(id);
    const endpoint = isActive ? 'deactivate' : 'activate';
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${baseUrl}/users/users/${id}/${endpoint}`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } });
        const result = await response.json();
        if(!response.ok || !result.success) throw new Error(result.message || 'Failed to update status');
        fetchVeterinarians();
    } catch (err: any) {
        alert(err.message);
    } finally {
        setActionLoadingId(null);
    }
  };

  const openInfoModal = (vet: Veterinarian, type: 'ratings' | 'jobs' | 'reports' | 'cv') => {
    setSelectedVet(vet);
    setModalType(type);
  };

  const closeModal = () => {
    setSelectedVet(null);
    setModalType(null);
    setEditVet(null);
  };
  
  const filteredVeterinarians = veterinarians.filter(vet => {
    const matchesSearch = vet.name.toLowerCase().includes(search.toLowerCase()) || vet.email.toLowerCase().includes(search.toLowerCase()) || (vet.specialization && vet.specialization.toLowerCase().includes(search.toLowerCase()));
    const matchesRating = ratingFilter === 'all' || (ratingFilter === '5' && (vet.avgRating || 0) >= 5) || (ratingFilter === '4' && (vet.avgRating || 0) >= 4 && (vet.avgRating || 0) < 5) || (ratingFilter === '3' && (vet.avgRating || 0) >= 3 && (vet.avgRating || 0) < 4) || (ratingFilter === '2' && (vet.avgRating || 0) >= 2 && (vet.avgRating || 0) < 3) || (ratingFilter === '1' && (vet.avgRating || 0) >= 1 && (vet.avgRating || 0) < 2) || (ratingFilter === '0' && (vet.avgRating || 0) === 0);
    return matchesSearch && matchesRating;
  });

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} size={16} className={`${i < Math.round(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
    ));
  };
  
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col w-full">
        {/* Top Navbar */}
        <div className="bg-white shadow px-4 lg:px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <h2 className="text-xl lg:text-2xl font-bold text-green-900 pl-8 lg:pl-0">Veterinarians</h2>
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 w-full lg:w-auto">
            <div className="flex gap-2 w-full lg:w-auto">
              <div className="relative flex-1 lg:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="w-full lg:w-80 pl-10 pr-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700" />
              </div>
              <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"><Filter size={16} /> Filters</button>
            </div>
            <select value={ratingFilter} onChange={e => setRatingFilter(e.target.value)} className={`px-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              <option value="all">All Ratings</option><option value="5">5 Stars</option><option value="4">4+ Stars</option><option value="3">3+ Stars</option><option value="2">2+ Stars</option><option value="1">1+ Stars</option><option value="0">No Ratings</option>
            </select>
            <button onClick={openAddModal} className="bg-green-800 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2">
                <Plus size={20} /><span className="hidden sm:inline">Add Vet</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 lg:p-6 overflow-y-auto flex-1">
          <div className="bg-white p-4 lg:p-6 rounded-lg">
            {loading ? <div className="flex items-center justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div><span className="ml-3 text-gray-600">Loading veterinarians...</span></div>
             : error ? <div className="text-center py-8"><p className="text-red-600 font-medium">{error}</p></div>
             : filteredVeterinarians.length === 0 ? <div className="text-center py-8"><p className="text-gray-600">No veterinarians found.</p></div>
             : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                {filteredVeterinarians.map((vet) => (
                  <div key={vet.id} className="bg-white rounded-xl hover:shadow-lg transition-all duration-200 border border-gray-300 shadow-sm p-4 lg:p-5 flex flex-col relative">
                    <div className="absolute top-2 right-2 z-10">
                      <button onClick={() => setMenuOpenId(menuOpenId === vet.id ? null : vet.id)} className="p-1 rounded-full hover:bg-green-100 text-green-700" title="Options"><MoreVertical size={20} /></button>
                      {menuOpenId === vet.id && (
                        <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg py-2 z-50 border border-gray-200">
                          <button onClick={() => { setMenuOpenId(null); openEditModal(vet); }} className="block w-full text-left px-4 py-2 text-sm hover:bg-green-50 text-green-900">Edit</button>
                          <button onClick={() => { setMenuOpenId(null); handleDeleteVet(vet.id); }} className="block w-full text-left px-4 py-2 text-sm hover:bg-red-50 text-red-700">Delete</button>
                          <button onClick={() => { setMenuOpenId(null); handleToggleStatus(vet.id, vet.isActive || false); }} disabled={actionLoadingId === vet.id} className={`block w-full text-left px-4 py-2 text-sm transition-colors duration-150 ${vet.isActive ? 'hover:bg-yellow-50 text-yellow-700' : 'hover:bg-green-50 text-green-700'}`}>
                              {actionLoadingId === vet.id ? 'Updating...' : (vet.isActive ? 'Deactivate' : 'Activate')}
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="pr-8">
                        <div className="mb-2 text-xs text-gray-400">ID: {vet.id}</div>
                        <div className="font-bold text-green-900 text-lg mb-1">{vet.name}</div>
                        <div className="text-gray-700 mb-1 break-all text-sm">{vet.email}</div>
                        {vet.specialization && <div className="text-sm mb-1"><span className="font-medium">Specialization:</span> {vet.specialization}</div>}
                        <div className="text-sm mb-1"><span className="font-medium">Verified:</span> <span className={vet.isVerified ? 'text-green-600' : 'text-red-600'}>{vet.isVerified ? ' Yes' : ' No'}</span></div>
                        <div className="text-sm mb-1"><span className="font-medium">Active:</span> <span className={vet.isActive ? 'text-green-600' : 'text-red-600'}>{vet.isActive ? ' Yes' : ' No'}</span></div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-200 flex flex-col space-y-2 text-sm">
                      <button onClick={() => openInfoModal(vet, 'jobs')} className="flex items-center justify-between text-left hover:bg-gray-50 p-1 rounded-md transition-colors"><div className="flex items-center gap-2"><Briefcase size={16} className="text-gray-500" /><span>Assigned Jobs</span></div><span className="font-semibold text-green-800">{vet.assignedJobs?.length || 0}</span></button>
                      <button onClick={() => openInfoModal(vet, 'reports')} className={`flex items-center justify-between text-left hover:bg-gray-50 p-1 rounded-md transition-colors ${vet.reports && vet.reports.length > 0 ? 'text-red-600' : 'text-gray-700'}`}><div className="flex items-center gap-2"><AlertTriangle size={16} /><span>Reports</span></div><span className="font-semibold">{vet.reports?.length || 0}</span></button>
                      <button onClick={() => openInfoModal(vet, 'cv')} disabled={!vet.cv} className="flex items-center justify-between text-left hover:bg-gray-50 p-1 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"><div className="flex items-center gap-2"><FileText size={16} className="text-gray-500" /><span>CV Details</span></div>{vet.cv ? (<span className="font-semibold text-green-600 hover:underline">View</span>) : (<span className="text-xs text-gray-400">Not Uploaded</span>)}</button>
                    </div>
                    <div className="mt-auto pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-between mb-2"><div className="flex items-center gap-2">{renderStars(vet.avgRating || 0)}<span className="text-sm font-medium">{vet.avgRating ? vet.avgRating.toFixed(1) : '0.0'}</span></div><span className="text-xs text-gray-500">({vet.ratings?.length || 0} reviews)</span></div>
                      <button onClick={() => openInfoModal(vet, 'ratings')} className="text-xs text-green-600 hover:text-green-800 underline">View all reviews</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* --- MODALS --- */}
        {modalType && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
            <div className="bg-white p-4 lg:p-6 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
              <button onClick={closeModal} className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 p-1"><X size={20} /></button>
              {modalType === 'ratings' && selectedVet && <RatingsModal vet={selectedVet} renderStars={renderStars} />}
              {modalType === 'jobs' && selectedVet && <JobsModal vet={selectedVet} />}
              {modalType === 'reports' && selectedVet && <ReportsModal vet={selectedVet} />}
              {modalType === 'cv' && selectedVet && <CvModal vet={selectedVet} />}
              {modalType === 'edit' && editVet && (
                <div className="w-full max-w-md mx-auto">
                    <h3 className="text-lg lg:text-xl font-semibold text-green-800 mb-4">{isAddMode ? 'Add New Veterinarian' : 'Edit Veterinarian'}</h3>
                    {editError && <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">{editError}</div>}
                    {editSuccess && <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">{editSuccess}</div>}
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Name</label><input type="text" value={editVet.name || ''} onChange={(e) => setEditVet({ ...editVet, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label><input type="email" value={editVet.email || ''} onChange={(e) => setEditVet({ ...editVet, email: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">{isAddMode ? 'Password' : 'New Password (optional)'}</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required={isAddMode} /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label><input type="text" value={editVet.specialization || ''} onChange={(e) => setEditVet({ ...editVet, specialization: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Availability</label><input type="text" value={editVet.availability || ''} onChange={(e) => setEditVet({ ...editVet, availability: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" /></div>
                        <div className="flex items-center gap-4 pt-2"><label className="flex items-center"><input type="checkbox" checked={editVet.isActive ?? true} onChange={(e) => setEditVet({ ...editVet, isActive: e.target.checked })} className="mr-2 h-4 w-4" /> Active</label><label className="flex items-center"><input type="checkbox" checked={editVet.isVerified ?? false} onChange={(e) => setEditVet({ ...editVet, isVerified: e.target.checked })} className="mr-2 h-4 w-4" /> Verified</label></div>
                        <div className="flex gap-3 pt-4"><button onClick={handleEditVet} disabled={editLoading} className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50">{editLoading ? 'Saving...' : (isAddMode ? 'Add Veterinarian' : 'Update Veterinarian')}</button><button onClick={closeModal} className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400">Cancel</button></div>
                    </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --- MODAL COMPONENTS (Reformatted and Fixed) ---

interface ModalProps {
  vet: Veterinarian;
}

interface RatingsModalProps extends ModalProps {
  // FIX #3: Changed from JSX.Element[] to the more robust React.ReactNode
  renderStars: (rating: number) => React.ReactNode;
}

const RatingsModal = ({ vet, renderStars }: RatingsModalProps) => (
  <>
    <h3 className="text-lg lg:text-xl font-semibold mb-4 text-green-800 pr-8">Reviews for {vet.name}</h3>
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-2">
        {renderStars(vet.avgRating || 0)}
        <span className="text-lg font-medium">{vet.avgRating ? vet.avgRating.toFixed(1) : '0.0'}</span>
        <span className="text-sm text-gray-500">({vet.ratings?.length || 0} reviews)</span>
      </div>
    </div>
    {vet.ratings && vet.ratings.length > 0 ? (
      <div className="space-y-4">
        {vet.ratings.map((rating) => (
          <div key={rating.id} className="border rounded-lg p-4 bg-gray-50">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                {renderStars(rating.rating)}
                <span className="font-medium">{rating.farmer.name}</span>
              </div>
              <span className="text-xs text-gray-500">{new Date(rating.createdAt).toLocaleDateString()}</span>
            </div>
            {rating.comment && <p className="text-gray-700 text-sm mt-2">{rating.comment}</p>}
          </div>
        ))}
      </div>
    ) : <p className="text-gray-600">No reviews yet.</p>}
  </>
);

const JobsModal = ({ vet }: ModalProps) => {
  const getStatusColor = (status: Job['status']) => {
    switch (status) {
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'assigned': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  return (
    <>
      <h3 className="text-lg lg:text-xl font-semibold mb-4 text-green-800 pr-8">Assigned Jobs for {vet.name}</h3>
      {vet.assignedJobs && vet.assignedJobs.length > 0 ? (
        <div className="space-y-4">
          {vet.assignedJobs.map((job) => (
            <div key={job.id} className="border rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-start">
                <p className="font-bold text-gray-800">{job.title}</p>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(job.status)}`}>{job.status}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">Animal: {job.animal}</p>
              <p className="text-sm text-gray-500 mt-2">Posted by: {job.postedBy.name}</p>
            </div>
          ))}
        </div>
      ) : <p className="text-gray-600">No jobs assigned to this veterinarian.</p>}
    </>
  );
};

const ReportsModal = ({ vet }: ModalProps) => (
  <>
    <h3 className="text-lg lg:text-xl font-semibold mb-4 text-red-700 pr-8 flex items-center gap-2"><AlertTriangle /> Reports Against {vet.name}</h3>
    {vet.reports && vet.reports.length > 0 ? (
      <div className="space-y-4">
        {vet.reports.map((report) => (
          <div key={report.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
              <p className="font-bold text-red-800">{report.reason}</p>
              <span className="text-xs text-gray-500">{new Date(report.createdAt).toLocaleDateString()}</span>
            </div>
            {report.description && <p className="text-gray-700 text-sm mt-2 bg-white p-2 rounded">{report.description}</p>}
            <div className="text-sm text-gray-600 mt-3 pt-2 border-t border-red-100">
              <p>Status: <span className='font-medium'>{report.status}</span></p>
              <p>Reported by: <span className='font-medium'>{report.reporter.name}</span></p>
            </div>
          </div>
        ))}
      </div>
    ) : <p className="text-gray-600">No reports filed against this veterinarian.</p>}
  </>
);

const CvModal = ({ vet }: ModalProps) => {
  const cvData = vet.cv?.parsedData?.parsedData || vet.cv?.parsedData;
  if (!cvData) {
    return (
      <div>
        <h3 className="text-lg lg:text-xl font-semibold mb-4 text-gray-800 pr-8">CV for {vet.name}</h3>
        <p className="text-gray-600">CV data is not available or could not be parsed.</p>
      </div>
    );
  }
  return (
    <>
      <div className="mb-6"><h3 className="text-xl lg:text-2xl font-bold text-green-800 pr-8">CV: {vet.name}</h3></div>
      <div className="space-y-6">
        {cvData.bio && <section><h4 className="text-lg font-semibold text-gray-700 mb-2 border-b pb-1">Bio</h4><p className="text-gray-600 text-sm leading-relaxed">{cvData.bio}</p></section>}
        {cvData.skills && cvData.skills.length > 0 && <section><h4 className="text-lg font-semibold text-gray-700 mb-2 border-b pb-1">Skills</h4><div className="flex flex-wrap gap-2">{cvData.skills.map((skill, i) => ( <span key={i} className="bg-gray-200 text-gray-800 text-xs font-medium px-2.5 py-1 rounded-full">{skill}</span> ))}</div></section>}
        {cvData.experience && cvData.experience.length > 0 && <section><h4 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1 flex items-center gap-2"><Book size={20}/> Professional Experience</h4><div className="space-y-4">{cvData.experience.map((exp, i) => ( <div key={i} className="pl-4 border-l-2 border-green-200"><p className="font-bold text-gray-800">{exp.title}</p><p className="text-sm font-medium text-green-700">{exp.company}</p><p className="text-xs text-gray-500 mb-1">{exp.startDate} – {exp.endDate}</p><p className="text-sm text-gray-600">{exp.description}</p></div> ))}</div></section>}
        {cvData.education && cvData.education.length > 0 && <section><h4 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1 flex items-center gap-2"><GraduationCap size={20}/> Education</h4><div className="space-y-3">{cvData.education.map((edu, i) => ( <div key={i} className="pl-4"><p className="font-bold text-gray-800">{edu.degree}</p><p className="text-sm text-gray-600">{edu.institution} - <span className="font-medium">{edu.year}</span></p></div> ))}</div></section>}
        {cvData.certificates && cvData.certificates.length > 0 && <section><h4 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1 flex items-center gap-2"><Award size={20}/> Certificates</h4><ul className="space-y-2 list-disc list-inside">{cvData.certificates.map((cert, i) => ( <li key={i} className="text-sm text-gray-700"><span className="font-semibold">{cert.name}</span> ({cert.year}) - <span className="italic">{cert.issuer}</span></li> ))}</ul></section>}
      </div>
    </>
  );
};
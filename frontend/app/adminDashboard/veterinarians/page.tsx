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
  const [errorModalMessage, setErrorModalMessage] = useState<string | null>(null);
  
  // NEW: State to manage the delete confirmation modal
  const [vetToDelete, setVetToDelete] = useState<Veterinarian | null>(null);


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
        
        const vets: Veterinarian[] = allUsers.filter((user) => user.role === 'veterinarian');
  
        const jobsResult = await jobsResponse.json();
        const reportsResult = await reportsResponse.json();
        const allJobs: Job[] = jobsResult?.jobs ?? [];
        const allReports: UserReport[] = reportsResult?.reports ?? [];
        
        const vetDetailPromises = vets.map(vet => {
          return Promise.allSettled([
            fetch(`${baseUrl}/vets/${vet.id}/ratings`, { headers: { Authorization: `Bearer ${token}` } }),
            fetch(`${baseUrl}/vets/${vet.id}/ratings/average`, { headers: { Authorization: `Bearer ${token}` } }),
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
      const url = isAddMode ? `${baseUrl}/users/admin/users` : `${baseUrl}/users/users/${editVet.id}`;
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

  // MODIFIED: This function now just opens the confirmation modal
  const handleDeleteVet = (vet: Veterinarian) => {
    setMenuOpenId(null);
    setVetToDelete(vet);
  };

  // NEW: This function handles the actual deletion after confirmation
  const handleConfirmDelete = async () => {
    if (!vetToDelete) return;
    setActionLoadingId(vetToDelete.id);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${baseUrl}/users/users/${vetToDelete.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Failed to delete veterinarian');
      fetchVeterinarians();
    } catch (err: any) {
      setErrorModalMessage(err.message);
    } finally {
      setActionLoadingId(null);
      setVetToDelete(null); // Close the confirmation modal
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
        setErrorModalMessage(err.message);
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
                          {/* MODIFIED: This button now opens the confirmation modal */}
                          <button onClick={() => handleDeleteVet(vet)} className="block w-full text-left px-4 py-2 text-sm hover:bg-red-50 text-red-700">Delete</button>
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
        
        {/* --- INFO MODALS --- */}
        {modalType && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 z-50">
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

        {/* --- ERROR MODAL --- */}
        {errorModalMessage && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 z-[60]">
            <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md mx-auto text-center">
                <AlertTriangle className="mx-auto h-12 w-12 text-red-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">An Error Occurred</h3>
                <p className="mt-2 text-sm text-gray-600">{errorModalMessage}</p>
                <button
                    onClick={() => setErrorModalMessage(null)}
                    className="mt-6 w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                    Close
                </button>
            </div>
          </div>
        )}
        
        {/* NEW: DELETE CONFIRMATION MODAL */}
        {vetToDelete && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 z-[60]">
                <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md mx-auto">
                    <div className="text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                            <AlertTriangle className="h-6 w-6 text-red-600" aria-hidden="true" />
                        </div>
                        <h3 className="mt-4 text-lg font-semibold text-gray-900">Delete Veterinarian</h3>
                        <div className="mt-2">
                            <p className="text-sm text-gray-600">
                                Are you sure you want to delete <span className="font-bold">{vetToDelete.name}</span>? 
                                This action is permanent and cannot be undone.
                            </p>
                        </div>
                    </div>
                    <div className="mt-6 flex gap-3 justify-end">
                        <button
                            type="button"
                            onClick={() => setVetToDelete(null)}
                            className="inline-flex justify-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleConfirmDelete}
                            disabled={actionLoadingId === vetToDelete.id}
                            className="inline-flex justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 disabled:opacity-50"
                        >
                            {actionLoadingId === vetToDelete.id ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}

// --- MODAL COMPONENTS ---
// (No changes needed in these components)
// ... (RatingsModal, JobsModal, ReportsModal, CvModal) ...
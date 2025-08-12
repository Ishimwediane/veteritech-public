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
  bio?: string; summary?: string; skills?: string[]; experience?: { title: string; company: string; startDate: string; endDate: string; description: string; }[]; education?: { degree: string; institution: string; year: string; }[]; certificates?: { name: string; issuer: string; year: string; }[];
}
interface CV {
  id: number; fileUrl: string; parsedData?: ParsedCVData;
}
interface Veterinarian {
  id: number; name: string; email: string; role: 'veterinarian'; isActive?: boolean; isVerified?: boolean; specialization?: string; availability?: string; avgRating?: number; ratings?: VetRating[]; assignedJobs?: Job[]; reports?: UserReport[]; cv?: CV | null;
}

// --- MODAL COMPONENT PROPS ---
interface ModalProps {
  vet: Veterinarian;
}
interface RatingsModalProps extends ModalProps {
  renderStars: (rating: number) => React.ReactElement[];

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
      
      const vetsWithDetails = await Promise.all(
        vets.map(async (vet) => {
          const [ratingsResult, avgResult, cvResult] = await Promise.allSettled([
            fetch(`${baseUrl}/vets/${vet.id}/ratings`, { headers: { Authorization: `Bearer ${token}` } }),
            fetch(`${baseUrl}/vets/${vet.id}/ratings/average`, { headers: { Authorization: `Bearer ${token}` } }),
            fetch(`${baseUrl}/cv/user/${vet.id}/cv`, { headers: { Authorization: `Bearer ${token}` } })
          ]);
  
          let ratings: VetRating[] = [];
          let avgRating = 0;
          let cv: CV | null = null;
  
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
          
          return { 
            ...vet, 
            ratings, 
            avgRating, 
            cv,
            assignedJobs: allJobs.filter(job => job.assignedTo?.id === vet.id),
            reports: allReports.filter(report => report.reportedUser.id === vet.id),
          };
        })
      );
      
      setVeterinarians(vetsWithDetails);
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

  const closeModal = () => {
    setModalType(null);
    setSelectedVet(null);
    setEditVet(null);
    setEditError('');
    setEditSuccess('');
    setPassword('');
  };

  const openAddModal = () => {
    setIsAddMode(true);
    setEditVet({ name: '', email: '', role: 'veterinarian', isActive: true, isVerified: false, specialization: '', availability: '' });
    setModalType('edit');
  };
  
  const openEditModal = (vet: Veterinarian) => {
    setIsAddMode(false);
    setEditVet(vet);
    setModalType('edit');
  };

  const handleEditVet = async () => {
    if (!editVet) return;
    const payload: any = { 
        name: editVet.name, 
        email: editVet.email, 
        role: 'veterinarian', // Ensure role is always vet
        isActive: editVet.isActive, 
        isVerified: editVet.isVerified, 
        specialization: editVet.specialization, 
        availability: editVet.availability 
    };
    if (password) payload.password = password;

    setEditLoading(true);
    setEditError('');
    setEditSuccess('');
    try {
      const token = localStorage.getItem('authToken');
      // Use a consistent endpoint for creating/updating users
      const url = isAddMode ? `${baseUrl}/users/admin/users` : `${baseUrl}/users/admin/users/${editVet.id}`;
      const method = isAddMode ? 'POST' : 'PUT';
      const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Failed to save veterinarian');
      
      setEditSuccess(isAddMode ? 'Veterinarian added successfully!' : 'Veterinarian updated successfully!');
      await fetchVeterinarians(); // Use await to ensure data is fresh before closing
      setTimeout(() => closeModal(), 1500);
    } catch (err: any) {
      setEditError(err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteVet = (vet: Veterinarian) => {
    setMenuOpenId(null);
    setVetToDelete(vet);
  };

  const handleConfirmDelete = async () => {
    if (!vetToDelete) return;
    setActionLoadingId(vetToDelete.id);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${baseUrl}/users/users/${vetToDelete.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Failed to delete veterinarian');
      await fetchVeterinarians();
    } catch (err: any) {
      setErrorModalMessage(err.message);
    } finally {
      setActionLoadingId(null);
      setVetToDelete(null);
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
        await fetchVeterinarians();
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

  const filteredVeterinarians = veterinarians.filter(vet => {
    const matchesSearch = vet.name.toLowerCase().includes(search.toLowerCase()) || vet.email.toLowerCase().includes(search.toLowerCase()) || (vet.specialization && vet.specialization.toLowerCase().includes(search.toLowerCase()));
    if (ratingFilter === 'all') return matchesSearch;
    const ratingValue = parseFloat(ratingFilter);
    const vetRating = vet.avgRating || 0;
    const matchesRating = ratingFilter === '0' ? vetRating === 0 : vetRating >= ratingValue;
    return matchesSearch && matchesRating;
  });

  const renderStars = (rating: number) => Array.from({ length: 5 }, (_, i) => (
    <Star key={i} size={16} className={`${i < Math.round(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
  ));
  
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col w-full">
        <header className="bg-white shadow px-4 lg:px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <h2 className="text-xl lg:text-2xl font-bold text-green-900 pl-8 lg:pl-0">Veterinarians</h2>
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 w-full lg:w-auto">
            <div className="flex gap-2 w-full lg:w-auto">
              <div className="relative flex-1 lg:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input type="text" placeholder="Search by name, email, or specialty..." value={search} onChange={e => setSearch(e.target.value)} className="w-full lg:w-80 pl-10 pr-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700" />
              </div>
              <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"><Filter size={16} /> Filters</button>
            </div>
            <select value={ratingFilter} onChange={e => setRatingFilter(e.target.value)} className={`px-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              <option value="all">All Ratings</option><option value="4">4+ Stars</option><option value="3">3+ Stars</option><option value="2">2+ Stars</option><option value="1">1+ Star</option><option value="0">Unrated</option>
            </select>
            <button onClick={openAddModal} className="bg-green-800 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"><Plus size={20} /><span className="hidden sm:inline">Add Vet</span></button>
          </div>
        </header>

        <main className="p-4 lg:p-6 overflow-y-auto flex-1">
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
        </main>
        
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

        {errorModalMessage && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 z-[60]">
            <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md mx-auto text-center">
                <AlertTriangle className="mx-auto h-12 w-12 text-red-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">An Error Occurred</h3>
                <p className="mt-2 text-sm text-gray-600">{errorModalMessage}</p>
                <button onClick={() => setErrorModalMessage(null)} className="mt-6 w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700">Close</button>
            </div>
          </div>
        )}
        
        {vetToDelete && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 z-[60]">
                <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md mx-auto">
                    <div className="text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100"><AlertTriangle className="h-6 w-6 text-red-600" aria-hidden="true" /></div>
                        <h3 className="mt-4 text-lg font-semibold text-gray-900">Delete Veterinarian</h3>
                        <div className="mt-2"><p className="text-sm text-gray-600">Are you sure you want to delete <span className="font-bold">{vetToDelete.name}</span>? This action is permanent.</p></div>
                    </div>
                    <div className="mt-6 flex gap-3 justify-end">
                        <button type="button" onClick={() => setVetToDelete(null)} className="inline-flex justify-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">Cancel</button>
                        <button type="button" onClick={handleConfirmDelete} disabled={actionLoadingId === vetToDelete.id} className="inline-flex justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 disabled:opacity-50">{actionLoadingId === vetToDelete.id ? 'Deleting...' : 'Confirm Delete'}</button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}

// --- MODAL SUB-COMPONENTS ---

const RatingsModal = ({ vet, renderStars }: RatingsModalProps) => (
  <div>
    <h3 className="text-xl font-semibold mb-4 text-green-800">Ratings for {vet.name}</h3>
    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
      {vet.ratings && vet.ratings.length > 0 ? (
        vet.ratings.map(rating => (
          <div key={rating.id} className="p-3 border rounded-lg bg-gray-50">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold text-gray-800">{rating.farmer.name}</p>
                <p className="text-xs text-gray-500">{new Date(rating.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex">{renderStars(rating.rating)}</div>
            </div>
            {rating.comment && <p className="mt-2 text-sm text-gray-600 italic">"{rating.comment}"</p>}
          </div>
        ))
      ) : (
        <p className="text-gray-500 text-center py-4">No ratings found for this veterinarian.</p>
      )}
    </div>
  </div>
);

const JobsModal = ({ vet }: ModalProps) => (
  <div>
    <h3 className="text-xl font-semibold mb-4 text-green-800">Assigned Jobs for {vet.name}</h3>
    <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
      {vet.assignedJobs && vet.assignedJobs.length > 0 ? (
        vet.assignedJobs.map(job => (
          <div key={job.id} className="p-3 border rounded-lg bg-gray-50">
            <p className="font-semibold">{job.title}</p>
            <p className="text-sm">Animal: {job.animal}</p>
            <p className="text-sm">Status: <span className="capitalize font-medium">{job.status}</span></p>
            <p className="text-xs text-gray-500 mt-1">Posted by: {job.postedBy.name}</p>
          </div>
        ))
      ) : (
        <p className="text-gray-500 text-center py-4">No jobs assigned to this veterinarian.</p>
      )}
    </div>
  </div>
);

const ReportsModal = ({ vet }: ModalProps) => (
  <div>
    <h3 className="text-xl font-semibold mb-4 text-red-800">Reports Against {vet.name}</h3>
    <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
      {vet.reports && vet.reports.length > 0 ? (
        vet.reports.map(report => (
          <div key={report.id} className="p-3 border border-red-200 rounded-lg bg-red-50">
            <p className="font-semibold text-red-900">{report.reason}</p>
            {report.description && <p className="text-sm text-red-800 mt-1">{report.description}</p>}
            <p className="text-sm mt-2">Status: <span className="capitalize font-medium">{report.status}</span></p>
            <p className="text-xs text-gray-500 mt-1">Reported by: {report.reporter.name} on {new Date(report.createdAt).toLocaleDateString()}</p>
          </div>
        ))
      ) : (
        <p className="text-gray-500 text-center py-4">No reports filed against this user.</p>
      )}
    </div>
  </div>
);

const CvModal = ({ vet }: ModalProps) => {
  const cvData = vet.cv?.parsedData;

  if (!vet.cv || !cvData) {
    return (
      <div>
        <h3 className="text-xl font-semibold mb-4 text-green-800">CV for {vet.name}</h3>
        <p className="text-gray-500 text-center py-4">CV data is not available for this veterinarian.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-green-800">CV for {vet.name}</h3>
        {vet.cv.fileUrl && <a href={vet.cv.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700">View Original PDF</a>}
      </div>
      <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
        {(cvData.bio || cvData.summary) && (
          <div>
            <h4 className="font-bold text-lg mb-2 flex items-center gap-2"><Book size={18}/> Summary / Bio</h4>
            <p className="text-gray-700 whitespace-pre-wrap">{cvData.bio || cvData.summary}</p>
          </div>
        )}
        {cvData.skills && cvData.skills.length > 0 && (
          <div>
            <h4 className="font-bold text-lg mb-2 flex items-center gap-2"><Star size={18}/> Skills</h4>
            <div className="flex flex-wrap gap-2">
              {cvData.skills.map((skill, i) => <span key={i} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">{skill}</span>)}
            </div>
          </div>
        )}
        {cvData.experience && cvData.experience.length > 0 && (
          <div>
            <h4 className="font-bold text-lg mb-2 flex items-center gap-2"><Briefcase size={18}/> Experience</h4>
            <div className="space-y-4 border-l-2 border-gray-200 pl-4">
              {cvData.experience.map((exp, i) => (
                <div key={i}>
                  <p className="font-semibold text-gray-800">{exp.title} at {exp.company}</p>
                  <p className="text-sm text-gray-500">{exp.startDate} - {exp.endDate}</p>
                  <p className="text-sm text-gray-600 mt-1">{exp.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {cvData.education && cvData.education.length > 0 && (
          <div>
            <h4 className="font-bold text-lg mb-2 flex items-center gap-2"><GraduationCap size={18}/> Education</h4>
            <div className="space-y-2">
              {cvData.education.map((edu, i) => <p key={i} className="text-gray-700">{edu.degree}, {edu.institution} ({edu.year})</p>)}
            </div>
          </div>
        )}
        {cvData.certificates && cvData.certificates.length > 0 && (
          <div>
            <h4 className="font-bold text-lg mb-2 flex items-center gap-2"><Award size={18}/> Certificates</h4>
            <ul className="list-disc list-inside text-gray-700">
              {cvData.certificates.map((cert, i) => <li key={i}>{cert.name} from {cert.issuer} ({cert.year})</li>)}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
'use client';

// This import is essential. It brings 'React' into scope, which provides the 'JSX' type definitions.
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
interface DetailedUser {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive?: boolean;
  isVerified?: boolean;
  specialization?: string;
  availability?: string;
  avgRating?: number;
  ratings?: VetRating[];
  assignedJobs?: Job[];
  reports?: UserReport[];
  cv?: CV | null;
}

// --- MODAL COMPONENT PROPS ---
interface ModalProps {
  vet: DetailedUser;
}

interface RatingsModalProps extends ModalProps {
   renderStars: (rating: number) => React.ReactElement[];

}


// --- MAIN COMPONENT ---
export default function UsersPage() {
  const [users, setUsers] = useState<DetailedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const USERS_PER_PAGE = 12;

  const [modalType, setModalType] = useState<'ratings' | 'jobs' | 'reports' | 'cv' | 'edit' | null>(null);
  const [selectedUser, setSelectedUser] = useState<DetailedUser | null>(null);
  const [editUser, setEditUser] = useState<Partial<DetailedUser> | null>(null);
  const [isAddMode, setIsAddMode] = useState(false);
  const [password, setPassword] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const [userToDelete, setUserToDelete] = useState<DetailedUser | null>(null);
  const [errorModalMessage, setErrorModalMessage] = useState<string | null>(null);

  const baseUrl = 'https://veteritech.onrender.com';

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('⚠️ You must be logged in as an admin to view this page.');
        return;
      }
  
      const [usersResponse, jobsResponse, reportsResponse] = await Promise.all([
        fetch(`${baseUrl}/users/users`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${baseUrl}/jobs/admin/jobs`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${baseUrl}/users/admin/userreports`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      
      const usersResult = await usersResponse.json();
      if (!usersResponse.ok || !usersResult.success) throw new Error(usersResult.message || 'Failed to fetch users');
      const baseUsers: DetailedUser[] = usersResult.data.users || usersResult.data;
  
      const jobsResult = await jobsResponse.json();
      const reportsResult = await reportsResponse.json();
      const allJobs: Job[] = jobsResult?.jobs ?? [];
      const allReports: UserReport[] = reportsResult?.reports ?? [];
      
      const detailedUsers = await Promise.all(
        baseUsers.map(async (user) => {
          if (user.role !== 'veterinarian') {
            return {
                ...user,
                assignedJobs: allJobs.filter(job => job.postedBy.id === user.id),
                reports: allReports.filter(report => report.reportedUser.id === user.id),
            };
          }
          
          const [ratingsResult, avgResult, cvResult] = await Promise.allSettled([
            fetch(`${baseUrl}/vets/${user.id}/ratings`, { headers: { Authorization: `Bearer ${token}` } }),
            fetch(`${baseUrl}/vets/${user.id}/ratings/average`, { headers: { Authorization: `Bearer ${token}` } }),
            fetch(`${baseUrl}/cv/user/${user.id}/cv`, { headers: { Authorization: `Bearer ${token}` } })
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
            ...user, 
            ratings, 
            avgRating, 
            cv,
            assignedJobs: allJobs.filter(job => job.assignedTo?.id === user.id),
            reports: allReports.filter(report => report.reportedUser.id === user.id),
          };
        })
      );
      
      setUsers(detailedUsers);
    } catch (err: any) {
      setError(err.message || '❌ Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const closeModal = () => {
    setModalType(null);
    setSelectedUser(null);
    setEditUser(null);
    setEditError('');
    setEditSuccess('');
    setPassword('');
  };

  const openAddModal = () => {
    setIsAddMode(true);
    setEditUser({ name: '', email: '', role: 'user', isActive: true, isVerified: false, specialization: '', availability: '' });
    setModalType('edit');
  };
  
  const openEditModal = (user: DetailedUser) => {
    setIsAddMode(false);
    setEditUser(user);
    setModalType('edit');
  };

  const openInfoModal = (user: DetailedUser, type: 'ratings' | 'jobs' | 'reports' | 'cv') => {
    setSelectedUser(user);
    setModalType(type);
  };

  const handleEditUser = async () => {
    if (!editUser) return;
    const payload: any = {
      name: editUser.name, email: editUser.email, role: editUser.role, isActive: editUser.isActive, isVerified: editUser.isVerified,
    };
    if (password) payload.password = password;
    if (editUser.role === 'veterinarian') {
        payload.specialization = editUser.specialization;
        payload.availability = editUser.availability;
    }
    setEditLoading(true);
    setEditError('');
    setEditSuccess('');
    try {
      const token = localStorage.getItem('authToken');
      const url = isAddMode ? `${baseUrl}/users/admin/users` : `${baseUrl}/users/admin/users/${editUser.id}`;
      const method = isAddMode ? 'POST' : 'PUT';
      const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Failed to save user');
      setEditSuccess(isAddMode ? 'User added successfully!' : 'User updated successfully!');
      await fetchUsers();
      setTimeout(() => { closeModal(); }, 1500);
    } catch (err: any) {
      setEditError(err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteUser = (user: DetailedUser) => {
    setMenuOpenId(null);
    setUserToDelete(user);
  };
  
  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setActionLoadingId(userToDelete.id);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${baseUrl}/users/users/${userToDelete.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Failed to delete user');
      await fetchUsers();
    } catch (err: any) {
      setErrorModalMessage(err.message);
    } finally {
      setActionLoadingId(null);
      setUserToDelete(null);
    }
  };

  const handleToggleStatus = async (id: number, isActive: boolean) => {
    setActionLoadingId(id);
    const endpoint = isActive ? `${baseUrl}/users/users/${id}/deactivate` : `${baseUrl}/users/users/${id}/activate`;
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(endpoint, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } });
        const result = await response.json();
        if(!response.ok || !result.success) throw new Error(result.message || 'Failed to update status');
        await fetchUsers();
    } catch (err: any) {
        setErrorModalMessage(err.message);
    } finally {
        setActionLoadingId(null);
    }
  };

  const filteredUsers = users.filter(user =>
    (roleFilter === 'all' || user.role === roleFilter) &&
    (user.name.toLowerCase().includes(search.toLowerCase()) ||
     user.email.toLowerCase().includes(search.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * USERS_PER_PAGE, currentPage * USERS_PER_PAGE);

  const renderStars = (rating: number) => Array.from({ length: 5 }, (_, i) => (
    <Star key={i} size={16} className={`${i < Math.round(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
  ));

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col w-full">
        {/* Top Navbar */}
        <header className="bg-white shadow px-4 lg:px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <h2 className="text-xl lg:text-2xl font-bold text-green-900 pl-8 lg:pl-0">All Users</h2>
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 w-full lg:w-auto">
            <div className="flex gap-2 w-full lg:w-auto">
              <div className="relative flex-1 lg:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input type="text" placeholder="Search by name or email..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }} className="w-full lg:w-80 pl-10 pr-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700" />
              </div>
              <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"><Filter size={16} /> Filters</button>
            </div>
            <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setCurrentPage(1); }} className={`px-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              <option value="all">All Roles</option><option value="farmer">Farmer</option><option value="veterinarian">Veterinarian</option><option value="user">User</option><option value="admin">Admin</option>
            </select>
            <button onClick={openAddModal} className="bg-green-800 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"><Plus size={20} /> <span className="hidden sm:inline">Add User</span></button>
          </div>
        </header>

        {/* Content */}
        <main className="p-4 lg:p-6 overflow-y-auto flex-1">
          <div className="bg-white p-4 lg:p-6 rounded-lg">
            {loading ? <div className="flex items-center justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div><span className="ml-3 text-gray-600">Loading users...</span></div>
             : error ? <div className="text-center py-8"><p className="text-red-600 font-medium">{error}</p></div>
             : filteredUsers.length === 0 ? <div className="text-center py-8"><p className="text-gray-600">No users found.</p></div>
             : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                  {paginatedUsers.map((user) => (
                    <div key={user.id} className="bg-white rounded-xl hover:shadow-lg transition-all duration-200 border border-gray-300 shadow-sm p-4 lg:p-5 flex flex-col relative">
                      <div className="absolute top-2 right-2 z-20">
                        <button onClick={() => setMenuOpenId(menuOpenId === user.id ? null : user.id)} className="p-1 rounded-full hover:bg-green-100 text-green-700" title="Options"><MoreVertical size={20} /></button>
                        {menuOpenId === user.id && (
                          <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg py-2 z-50 border border-gray-200">
                            <button onClick={() => { setMenuOpenId(null); openEditModal(user); }} className="block w-full text-left px-4 py-2 text-sm hover:bg-green-50 text-green-900">Edit</button>
                            <button onClick={() => handleDeleteUser(user)} className="block w-full text-left px-4 py-2 text-sm hover:bg-red-50 text-red-700">Delete</button>
                            <button onClick={() => { setMenuOpenId(null); handleToggleStatus(user.id, user.isActive || false); }} disabled={actionLoadingId === user.id} className={`block w-full text-left px-4 py-2 text-sm transition-colors duration-150 ${user.isActive ? 'hover:bg-yellow-50 text-yellow-700' : 'hover:bg-green-50 text-green-700'}`}>
                              {actionLoadingId === user.id ? 'Updating...' : (user.isActive ? 'Deactivate' : 'Activate')}
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="pr-8">
                          <div className="mb-2 text-xs text-gray-400">ID: {user.id}</div>
                          <div className="font-bold text-green-900 text-lg mb-1">{user.name}</div>
                          <div className="text-gray-700 mb-1 break-all text-sm">{user.email}</div>
                          <div className="capitalize text-sm mb-1"><span className="font-medium">Role:</span> {user.role}</div>
                          {user.role === 'veterinarian' && user.specialization && <div className="text-sm mb-1"><span className="font-medium">Specialization:</span> {user.specialization}</div>}
                          <div className="text-sm mb-1"><span className="font-medium">Verified:</span> <span className={user.isVerified ? 'text-green-600' : 'text-red-600'}>{user.isVerified ? ' Yes' : ' No'}</span></div>
                          <div className="text-sm mb-1"><span className="font-medium">Active:</span> <span className={user.isActive ? 'text-green-600' : 'text-red-600'}>{user.isActive ? ' Yes' : ' No'}</span></div>
                      </div>
                      {user.role === 'veterinarian' && (
                        <>
                          <div className="mt-4 pt-4 border-t border-gray-200 flex flex-col space-y-2 text-sm">
                            <button onClick={() => openInfoModal(user, 'jobs')} className="flex items-center justify-between text-left hover:bg-gray-50 p-1 rounded-md transition-colors"><div className="flex items-center gap-2"><Briefcase size={16} className="text-gray-500" /><span>Assigned Jobs</span></div><span className="font-semibold text-green-800">{user.assignedJobs?.length || 0}</span></button>
                            <button onClick={() => openInfoModal(user, 'reports')} className={`flex items-center justify-between text-left hover:bg-gray-50 p-1 rounded-md transition-colors ${user.reports && user.reports.length > 0 ? 'text-red-600' : 'text-gray-700'}`}><div className="flex items-center gap-2"><AlertTriangle size={16} /><span>Reports</span></div><span className="font-semibold">{user.reports?.length || 0}</span></button>
                            <button onClick={() => openInfoModal(user, 'cv')} disabled={!user.cv} className="flex items-center justify-between text-left hover:bg-gray-50 p-1 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"><div className="flex items-center gap-2"><FileText size={16} className="text-gray-500" /><span>CV Details</span></div>{user.cv ? (<span className="font-semibold text-green-600 hover:underline">View</span>) : (<span className="text-xs text-gray-400">Not Uploaded</span>)}</button>
                          </div>
                          <div className="mt-auto pt-4 border-t border-gray-200">
                            <div className="flex items-center justify-between mb-2"><div className="flex items-center gap-2">{renderStars(user.avgRating || 0)}<span className="text-sm font-medium">{user.avgRating ? user.avgRating.toFixed(1) : '0.0'}</span></div><span className="text-xs text-gray-500">({user.ratings?.length || 0} reviews)</span></div>
                            <button onClick={() => openInfoModal(user, 'ratings')} className="text-xs text-green-600 hover:text-green-800 underline">View all reviews</button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-6">
                    <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50">Previous</button>
                    <span className="px-3 py-1">Page {currentPage} of {totalPages}</span>
                    <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50">Next</button>
                  </div>
                )}
              </>
            )}
          </div>
        </main>

        {/* --- MODALS --- */}
        {modalType && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 z-50">
            <div className="bg-white p-4 lg:p-6 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
              <button onClick={closeModal} className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 p-1"><X size={20} /></button>
              {modalType === 'ratings' && selectedUser && <RatingsModal vet={selectedUser} renderStars={renderStars} />}
              {modalType === 'jobs' && selectedUser && <JobsModal vet={selectedUser} />}
              {modalType === 'reports' && selectedUser && <ReportsModal vet={selectedUser} />}
              {modalType === 'cv' && selectedUser && <CvModal vet={selectedUser} />}
              {modalType === 'edit' && editUser && (
                <div className="w-full max-w-md mx-auto">
                    <h3 className="text-lg lg:text-xl font-semibold text-green-800 mb-4">{isAddMode ? 'Add New User' : 'Edit User'}</h3>
                    {editError && <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">{editError}</div>}
                    {editSuccess && <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">{editSuccess}</div>}
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Name</label><input type="text" value={editUser.name || ''} onChange={(e) => setEditUser({ ...editUser, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label><input type="email" value={editUser.email || ''} onChange={(e) => setEditUser({ ...editUser, email: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">{isAddMode ? 'Password' : 'New Password (optional)'}</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required={isAddMode} /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Role</label><select value={editUser.role || 'user'} onChange={(e) => setEditUser({ ...editUser, role: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"><option value="user">User</option><option value="farmer">Farmer</option><option value="veterinarian">Veterinarian</option><option value="admin">Admin</option></select></div>
                        {editUser.role === 'veterinarian' && (
                            <>
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label><input type="text" value={editUser.specialization || ''} onChange={(e) => setEditUser({ ...editUser, specialization: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" /></div>
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Availability</label><input type="text" value={editUser.availability || ''} onChange={(e) => setEditUser({ ...editUser, availability: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" /></div>
                            </>
                        )}
                        <div className="flex items-center gap-4 pt-2"><label className="flex items-center"><input type="checkbox" checked={editUser.isActive ?? true} onChange={(e) => setEditUser({ ...editUser, isActive: e.target.checked })} className="mr-2 h-4 w-4" /> Active</label><label className="flex items-center"><input type="checkbox" checked={editUser.isVerified ?? false} onChange={(e) => setEditUser({ ...editUser, isVerified: e.target.checked })} className="mr-2 h-4 w-4" /> Verified</label></div>
                        <div className="flex gap-3 pt-4"><button onClick={handleEditUser} disabled={editLoading} className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50">{editLoading ? 'Saving...' : (isAddMode ? 'Add User' : 'Update User')}</button><button onClick={closeModal} className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400">Cancel</button></div>
                    </div>
                </div>
              )}
            </div>
          </div>
        )}

        {userToDelete && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 z-[60]">
                <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md mx-auto">
                    <div className="text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100"><AlertTriangle className="h-6 w-6 text-red-600" aria-hidden="true" /></div>
                        <h3 className="mt-4 text-lg font-semibold text-gray-900">Delete User</h3>
                        <div className="mt-2">
                            <p className="text-sm text-gray-600">Are you sure you want to delete <span className="font-bold">{userToDelete.name}</span>? This action is permanent and cannot be undone.</p>
                        </div>
                    </div>
                    <div className="mt-6 flex gap-3 justify-end">
                        <button type="button" onClick={() => setUserToDelete(null)} className="inline-flex justify-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">Cancel</button>
                        <button type="button" onClick={handleConfirmDelete} disabled={actionLoadingId === userToDelete.id} className="inline-flex justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 disabled:opacity-50">{actionLoadingId === userToDelete.id ? 'Deleting...' : 'Confirm Delete'}</button>
                    </div>
                </div>
            </div>
        )}

        {errorModalMessage && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 z-[70]">
            <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md mx-auto text-center">
                <AlertTriangle className="mx-auto h-12 w-12 text-red-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">An Error Occurred</h3>
                <p className="mt-2 text-sm text-gray-600">{errorModalMessage}</p>
                <button onClick={() => setErrorModalMessage(null)} className="mt-6 w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">Close</button>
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
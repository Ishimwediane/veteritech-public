'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import { Menu, Pencil, Trash2, X, MoreVertical } from 'lucide-react';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive?: boolean;
  isVerified?: boolean;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editUser, setEditUser] = useState<User | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [isAddMode, setIsAddMode] = useState(false);
  const [roleFilter, setRoleFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [password, setPassword] = useState(''); // <-- Add password state
  const USERS_PER_PAGE = 16;
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [deactivatingId, setDeactivatingId] = useState<number | null>(null);

  const baseUrl = 'https://veteritech.onrender.com';

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('⚠️ You must be logged in as admin to view users.');
        setLoading(false);
        return;
      }
      const response = await fetch(`${baseUrl}/users/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to fetch users');
      }
      setUsers(result.data.users || result.data); // handle both array and object
    } catch (err: any) {
      setError(err.message || '❌ Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openEditModal = (user: User) => {
    setEditUser(user);
    setEditError('');
    setEditSuccess('');
    setIsEditModalOpen(true);
    setIsAddMode(false);
  };
  const openAddModal = () => {
    setEditUser({ id: 0, name: '', email: '', role: 'user', isActive: true, isVerified: false });
    setPassword(''); // Reset password field
    setEditError('');
    setEditSuccess('');
    setIsEditModalOpen(true);
    setIsAddMode(true);
  };

  const handleEditUser = async () => {
    if (!editUser) return;
    setEditLoading(true);
    setEditError('');
    setEditSuccess('');
    try {
      const token = localStorage.getItem('authToken');
      let response, result;
      if (isAddMode) {
        response = await fetch(`${baseUrl}/users/admin/users`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editUser.name,
            email: editUser.email,
            password: password || 'Veteritech@123', // Use default if empty
            role: editUser.role,
            isActive: editUser.isActive,
            isVerified: editUser.isVerified,
          }),
        });
        result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Failed to add user');
        }
        setUsers([...users, result.data.user || { ...editUser, id: result.data?.user?.id || Math.random() }]);
        setEditSuccess('✅ User added successfully!');
      } else {
        response = await fetch(`${baseUrl}/users/users/${editUser.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editUser.name,
            email: editUser.email,
            role: editUser.role,
            isActive: editUser.isActive,
            isVerified: editUser.isVerified,
          }),
        });
        result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Failed to update user');
        }
        setUsers(users.map((u) => (u.id === editUser.id ? { ...u, ...editUser } : u)));
        setEditSuccess('✅ User updated successfully!');
      }
      setTimeout(() => {
        setIsEditModalOpen(false);
        setEditSuccess('');
      }, 1200);
    } catch (err: any) {
      setEditError(err.message || '❌ Failed to update user.');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${baseUrl}/users/users/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to delete user');
      }
      setUsers(users.filter((u) => u.id !== id));
    } catch (err: any) {
      setError(err.message || '❌ Failed to delete user.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivateUser = async (id: number, isActive: boolean) => {
    setDeactivatingId(id);
    try {
      setError('');
      const token = localStorage.getItem('authToken');
      const url = isActive
        ? `${baseUrl}/users/users/${id}/deactivate`
        : `${baseUrl}/users/users/${id}/activate`;
      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update user status');
      }
      setUsers(users.map((u) => (u.id === id ? { ...u, isActive: !isActive } : u)));
    } catch (err: any) {
      setError(err.message || '❌ Failed to update user status.');
    } finally {
      setDeactivatingId(null);
      setMenuOpenId(null);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        {/* Top Navbar */}
        <div className="bg-white shadow px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-green-900">All Users</h2>
          <div className="flex items-center gap-4">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              className="border rounded px-3 py-1 text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700"
              style={{ minWidth: 200 }}
            />
            <select
              value={roleFilter}
              onChange={e => { setRoleFilter(e.target.value); setCurrentPage(1); }}
              className="border rounded px-3 py-1 text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700"
            >
              <option value="all">All Roles</option>
              <option value="farmer">Farmer</option>
              <option value="veterinarian">Veterinarian</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <button
              onClick={openAddModal}
              className="bg-green-800 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-2"
            >
              + Add User
            </button>
            <Menu className="text-green-800 cursor-pointer md:hidden" />
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            {loading ? (
              <p className="text-gray-600">Loading users...</p>
            ) : error ? (
              <p className="text-red-600 font-medium">{error}</p>
            ) : users.length === 0 ? (
              <p className="text-gray-600">No users found.</p>
            ) : (
               <>
                 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                   {users
                     .filter(user =>
                       (roleFilter === 'all' || user.role === roleFilter) &&
                       (user.name.toLowerCase().includes(search.toLowerCase()) ||
                        user.email.toLowerCase().includes(search.toLowerCase()))
                     )
                     .slice((currentPage - 1) * USERS_PER_PAGE, currentPage * USERS_PER_PAGE)
                     .map((user) => (
                       <div
                         key={user.id}
                         className="bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-200 transform hover:scale-105 active:scale-100 p-5 flex flex-col relative cursor-pointer"
                       >
                         <div className="absolute top-2 right-2 z-10">
                           <button
                             onClick={() => setMenuOpenId(menuOpenId === user.id ? null : user.id)}
                             className="p-1 rounded-full hover:bg-green-100 text-green-700"
                             title="Options"
                           >
                             <MoreVertical size={20} />
                           </button>
                           {menuOpenId === user.id && (
                             <div className="absolute right-0 mt-2 w-36 bg-white rounded-md shadow-lg py-2 z-50 border border-gray-200">
                               <button
                                 className="block w-full text-left px-4 py-2 text-sm hover:bg-green-50 text-green-900"
                                 onClick={() => { setMenuOpenId(null); openEditModal(user); }}
                               >
                                 Edit
                               </button>
                               <button
                                 className="block w-full text-left px-4 py-2 text-sm hover:bg-red-50 text-red-700"
                                 onClick={() => { setMenuOpenId(null); handleDeleteUser(user.id); }}
                               >
                                 Delete
                               </button>
                               <button
                                 className={`block w-full text-left px-4 py-2 text-sm rounded-md transition-colors duration-150 ${user.isActive ? 'hover:bg-yellow-50 text-yellow-700' : 'hover:bg-green-50 text-green-700'}`}
                                 onClick={() => handleDeactivateUser(user.id, !!user.isActive)}
                                 disabled={deactivatingId === user.id}
                               >
                                 {deactivatingId === user.id
                                   ? (user.isActive ? 'Deactivating...' : 'Activating...')
                                   : user.isActive ? 'Deactivate' : 'Activate'}
                               </button>
                             </div>
                           )}
                         </div>
                         <div className="mb-2 text-xs text-gray-400">ID: {user.id}</div>
                         <div className="font-bold text-green-900 text-lg mb-1">{user.name}</div>
                         <div className="text-gray-700 mb-1 break-all">{user.email}</div>
                         <div className="capitalize text-sm mb-1"><span className="font-medium">Role:</span> {user.role}</div>
                         <div className="text-sm mb-1"><span className="font-medium">Active:</span> {user.isActive ? 'Yes' : 'No'}</div>
                         <div className="text-sm mb-1"><span className="font-medium">Verified:</span> {user.isVerified ? 'Yes' : 'No'}</div>
                       </div>
                     ))}
                 </div>
                 {/* Pagination Controls */}
                 <div className="flex justify-center items-center gap-2 mt-8">
                   {Array.from({ length: Math.ceil(users.filter(user =>
                     (roleFilter === 'all' || user.role === roleFilter) &&
                     (user.name.toLowerCase().includes(search.toLowerCase()) ||
                      user.email.toLowerCase().includes(search.toLowerCase()))
                   ).length / USERS_PER_PAGE) }, (_, i) => i + 1).map(page => (
                     <button
                       key={page}
                       onClick={() => setCurrentPage(page)}
                       className={`px-3 py-1 rounded ${currentPage === page ? 'bg-green-800 text-white' : 'bg-gray-200 text-green-900'} hover:bg-green-700 hover:text-white transition`}
                     >
                       {page}
                     </button>
                   ))}
                 </div>
               </>
            )}
          </div>
        </div>

        {/* Edit Modal */}
        {isEditModalOpen && editUser && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg relative">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
              <h3 className="text-xl font-semibold mb-4 text-green-800">{isAddMode ? 'Add User' : 'Edit User'}</h3>
              <div className="grid gap-4">
                <input
                  type="text"
                  placeholder="Name"
                  value={editUser.name}
                  onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
                  className="p-2 border rounded text-gray-800 placeholder-gray-600"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={editUser.email}
                  onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                  className="p-2 border rounded text-gray-800 placeholder-gray-600"
                />
                {isAddMode && (
                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="p-2 border rounded text-gray-800 placeholder-gray-600"
                  />
                )}
                <select
                  value={editUser.role}
                  onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
                  className="p-2 border rounded text-gray-800"
                >
                  <option value="user">User</option>
                  <option value="farmer">Farmer</option>
                  <option value="veterinarian">Veterinarian</option>
                  <option value="admin">Admin</option>
                </select>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!editUser.isActive}
                    onChange={(e) => setEditUser({ ...editUser, isActive: e.target.checked })}
                  />
                  Active
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!editUser.isVerified}
                    onChange={(e) => setEditUser({ ...editUser, isVerified: e.target.checked })}
                  />
                  Verified
                </label>
              </div>
              <button
                onClick={handleEditUser}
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

'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
<<<<<<< HEAD
import { Menu, Pencil, Trash2, X, MoreVertical } from 'lucide-react';
=======
import { Menu, Pencil, Trash2, X, MoreVertical, Search, Filter, Plus } from 'lucide-react';
>>>>>>> main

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
<<<<<<< HEAD
=======
  const [showFilters, setShowFilters] = useState(false);
>>>>>>> main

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
<<<<<<< HEAD
            password: password || 'Veteritech@123', // Use default if empty
=======
            password: password,
>>>>>>> main
            role: editUser.role,
            isActive: editUser.isActive,
            isVerified: editUser.isVerified,
          }),
        });
<<<<<<< HEAD
        result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Failed to add user');
        }
        setUsers([...users, result.data.user || { ...editUser, id: result.data?.user?.id || Math.random() }]);
        setEditSuccess('✅ User added successfully!');
=======
>>>>>>> main
      } else {
        response = await fetch(`${baseUrl}/users/admin/users/${editUser.id}`, {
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
            ...(password && { password }), // Only include password if it's provided
          }),
        });
      }
      result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to save user');
      }
      setEditSuccess(isAddMode ? 'User added successfully!' : 'User updated successfully!');
      fetchUsers(); // Refresh the list
      setTimeout(() => {
        setIsEditModalOpen(false);
        setEditSuccess('');
      }, 1500);
    } catch (err: any) {
      setEditError(err.message || 'Failed to save user');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${baseUrl}/users/admin/users/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to delete user');
      }
      fetchUsers(); // Refresh the list
    } catch (err: any) {
      alert(err.message || 'Failed to delete user');
    }
  };

  const handleDeactivateUser = async (id: number, isActive: boolean) => {
    setDeactivatingId(id);
    try {
<<<<<<< HEAD
      setError('');
      const token = localStorage.getItem('authToken');
      const url = isActive
        ? `${baseUrl}/users/users/${id}/deactivate`
        : `${baseUrl}/users/users/${id}/activate`;
      const response = await fetch(url, {
=======
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${baseUrl}/users/admin/users/${id}/toggle-status`, {
>>>>>>> main
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update user status');
      }
<<<<<<< HEAD
      setUsers(users.map((u) => (u.id === id ? { ...u, isActive: !isActive } : u)));
    } catch (err: any) {
      setError(err.message || '❌ Failed to update user status.');
    } finally {
      setDeactivatingId(null);
      setMenuOpenId(null);
    }
  };

=======
      fetchUsers(); // Refresh the list
    } catch (err: any) {
      alert(err.message || 'Failed to update user status');
    } finally {
      setDeactivatingId(null);
    }
  };

  const filteredUsers = users.filter(user =>
    (roleFilter === 'all' || user.role === roleFilter) &&
    (user.name.toLowerCase().includes(search.toLowerCase()) ||
     user.email.toLowerCase().includes(search.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * USERS_PER_PAGE, currentPage * USERS_PER_PAGE);

>>>>>>> main
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col w-full">
        {/* Top Navbar */}
        <div className="bg-white shadow px-4 lg:px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <h2 className="text-xl lg:text-2xl font-bold text-green-900 pl-8 lg:pl-0">All Users</h2>
          
          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 w-full lg:w-auto">
            {/* Search and Filter Row */}
            <div className="flex gap-2 w-full lg:w-auto">
              {/* Search Bar */}
              <div className="relative flex-1 lg:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                  className="w-full lg:w-80 pl-10 pr-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700"
                />
              </div>
              
              {/* Filter Toggle for Mobile */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
              >
                <Filter size={16} />
                Filters
              </button>
            </div>
            
            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={e => { setRoleFilter(e.target.value); setCurrentPage(1); }}
              className={`px-4 py-2 border rounded-lg text-green-900 focus:outline-none focus:ring-2 focus:ring-green-700 ${
                showFilters ? 'block' : 'hidden lg:block'
              }`}
            >
              <option value="all">All Roles</option>
              <option value="farmer">Farmer</option>
              <option value="veterinarian">Veterinarian</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            
            {/* Add User Button */}
            <button
              onClick={openAddModal}
              className="bg-green-800 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              <span className="hidden sm:inline">Add User</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 lg:p-6 overflow-y-auto flex-1">
          <div className="bg-white p-4 lg:p-6 rounded-lg">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                <span className="ml-3 text-gray-600">Loading users...</span>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-600 font-medium">{error}</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">No users found.</p>
              </div>
            ) : (
<<<<<<< HEAD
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
=======
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
                  {paginatedUsers.map((user) => (
                    <div
                      key={user.id}
                      className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 border border-gray-200 p-4 lg:p-5 flex flex-col relative cursor-pointer"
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
                      <div className="text-gray-700 mb-1 break-all text-sm">{user.email}</div>
                      <div className="capitalize text-sm mb-1">
                        <span className="font-medium">Role:</span> {user.role}
                      </div>
                      <div className="text-sm mb-1">
                        <span className="font-medium">Active:</span> 
                        <span className={user.isActive ? 'text-green-600' : 'text-red-600'}>
                          {user.isActive ? ' Yes' : ' No'}
                        </span>
                      </div>
                      <div className="text-sm mb-1">
                        <span className="font-medium">Verified:</span> 
                        <span className={user.isVerified ? 'text-green-600' : 'text-red-600'}>
                          {user.isVerified ? ' Yes' : ' No'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-6">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Previous
                    </button>
                    <span className="px-3 py-1">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
>>>>>>> main
            )}
          </div>
        </div>

        {/* Edit/Add Modal */}
        {isEditModalOpen && editUser && (
<<<<<<< HEAD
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
=======
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
            <div className="bg-white p-4 lg:p-6 rounded-xl shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg lg:text-xl font-semibold text-green-800">
                  {isAddMode ? 'Add New User' : 'Edit User'}
                </h3>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
>>>>>>> main
                >
                  <X size={24} />
                </button>
              </div>

              {editError && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                  {editError}
                </div>
              )}

              {editSuccess && (
                <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
                  {editSuccess}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={editUser.name}
                    onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={editUser.email}
                    onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>

                {(isAddMode || password) && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isAddMode ? 'Password' : 'New Password (leave blank to keep current)'}
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      required={isAddMode}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                  <select
                    value={editUser.role}
                    onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="user">User</option>
                    <option value="farmer">Farmer</option>
                    <option value="veterinarian">Veterinarian</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="flex items-center gap-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={editUser.isActive}
                      onChange={(e) => setEditUser({ ...editUser, isActive: e.target.checked })}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">Active</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={editUser.isVerified}
                      onChange={(e) => setEditUser({ ...editUser, isVerified: e.target.checked })}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">Verified</span>
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleEditUser}
                    disabled={editLoading}
                    className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {editLoading ? 'Saving...' : (isAddMode ? 'Add User' : 'Update User')}
                  </button>
                  <button
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400"
                  >
                    Cancel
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

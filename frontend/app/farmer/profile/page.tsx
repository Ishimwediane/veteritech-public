'use client';

import React, { useState, useEffect } from 'react';
import { useAuth, User } from '@/app/context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';
import { Mail, MapPin, Edit, Save, XCircle, Lock, X } from 'lucide-react';

const API_BASE_URL = 'https://veteritech.onrender.com';

const FarmerProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  
  // Profile editing states
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<User> | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData(JSON.parse(JSON.stringify(user)));
    }
  }, [user]);

  const handleStartEditing = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsEditing(true);
  };

  const handleCancelEditing = () => {
    setIsEditing(false);
    if (user) {
      setFormData(JSON.parse(JSON.stringify(user)));
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData(prev => (prev ? { ...prev, [name]: value } : null));
  };
  
  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!formData || !user || !updateUser) return;

    setIsLoading(true);
    const toastId = toast.loading('Updating profile...');
    
    try {
      const token = user.token;
      if (!token) throw new Error('Session expired. Please login again.');

      const serverPayload = { name: formData.name, address: formData.address };

      await axios.put(`${API_BASE_URL}/auth/profile`, serverPayload, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      // Update context with the latest form data to avoid a page refresh
      updateUser(formData); 
      setIsEditing(false);
      toast.success('Profile updated successfully!', { id: toastId });

    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update profile.';
      toast.error(message, { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) return toast.error('All password fields are required.');
    if (newPassword !== confirmPassword) return toast.error('New passwords do not match.');
    if (newPassword.length < 6) return toast.error('New password must be at least 6 characters long.');

    setIsPasswordLoading(true);
    const toastId = toast.loading('Updating password...');

    try {
      if (!user?.token) throw new Error('Authentication token not found.');
      
      const payload = { oldPassword: currentPassword, newPassword };
      await axios.post(`${API_BASE_URL}/users/change-password`, payload, {
        headers: { Authorization: `Bearer ${user.token}` },
      });

      toast.success('Password updated successfully!', { id: toastId });
      setIsPasswordModalOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update password.';
      toast.error(message, { id: toastId });
    } finally {
      setIsPasswordLoading(false);
    }
  };

  if (!user || !formData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-600">Loading profile...</p>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSave}>
              <div className="bg-white rounded-lg shadow-md overflow-hidden relative pb-16">
                <div className="h-32 bg-green-950"></div>
                <div className="absolute top-20 left-6">
                  <img
                    className="w-32 h-32 rounded-full border-4 bg-green-950 border-white shadow-lg object-cover"
                    src={user.photoUrl || `https://ui-avatars.com/api/?name=${user.name}&background=0D8ABC&color=fff&size=128`}
                    alt="Profile"
                  />
                </div>
                <div className="flex justify-between items-start px-6 pt-6">
                  <div className="mt-16">
                    {isEditing ? (
                      <input
                        type="text" name="name" value={formData.name || ''} onChange={handleInputChange}
                        className="text-3xl font-bold text-gray-800 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"
                      />
                    ) : ( <h1 className="text-3xl font-bold text-gray-800">{user.name}</h1> )}
                    <p className="text-md text-gray-500 capitalize">{user.role}</p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {isEditing ? (
                      <>
                        <button type="submit" disabled={isLoading} className="flex items-center gap-2 bg-green-900 hover:bg-green-950 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow disabled:opacity-50">
                          <Save /> {isLoading ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button type="button" onClick={handleCancelEditing} className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow">
                          <XCircle /> Cancel
                        </button>
                      </>
                    ) : (
                      <button type="button" onClick={handleStartEditing} className="flex items-center gap-2 bg-green-950 hover:bg-green-800 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow">
                        <Edit /> Edit Profile
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-8 bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Profile Information</h2>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                  <div className="flex items-start gap-3">
                    <Mail className="text-gray-400 mt-1" size={20} />
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Email Address</dt>
                      <dd className="mt-1 text-md text-gray-900">{user.email}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="text-gray-400 mt-1 flex-shrink-0" size={20} />
                    <div className="w-full">
                      <dt className="text-sm font-medium text-gray-500">Address</dt>
                      {isEditing ? (
                        <input
                          type="text" name="address" value={formData.address || ''} onChange={handleInputChange}
                          className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"
                        />
                      ) : ( <dd className="mt-1 text-md text-gray-900">{user.address || 'Not specified'}</dd> )}
                    </div>
                  </div>
                </dl>
              </div>
            </form>
            <div className="mt-8 bg-white rounded-lg shadow-md p-6 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Account Security</h2>
                <p className="text-sm text-gray-500 mt-1">Update your password for better security.</p>
              </div>
              <button type="button" onClick={() => setIsPasswordModalOpen(true)} className="flex items-center gap-2 px-4 py-2 font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                <Lock /> Change Password
              </button>
            </div>
          </div>
        </div>
      </div>
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={() => setIsPasswordModalOpen(false)}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md relative" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-xl font-bold text-gray-800">Change Password</h3>
              <button onClick={() => setIsPasswordModalOpen(false)} className="text-gray-500 hover:text-gray-800"><X size={24} /></button>
            </div>
            <div className="p-6">
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Current Password</label>
                  <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">New Password</label>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Confirm New Password</label>
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required />
                </div>
                <div className="flex justify-end pt-4 gap-3">
                  <button type="button" onClick={() => setIsPasswordModalOpen(false)} className="px-6 py-2 font-semibold text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                  <button type="submit" disabled={isPasswordLoading} className="px-6 py-2 font-semibold text-white bg-green-900 rounded-lg hover:bg-green-800 transition-colors shadow disabled:opacity-50">
                    {isPasswordLoading ? 'Saving...' : 'Save Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FarmerProfilePage;
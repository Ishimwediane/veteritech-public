'use client';

import React, { useState, useEffect } from 'react';
import { useAuth, User } from '../../../context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';
import {
  MdEmail,
  MdLocationOn,
  MdWork,
  MdCalendarToday,
  MdEdit,
  MdSave,
  MdCancel,
  MdLock,
  MdClose,
} from 'react-icons/md';

const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<User> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  useEffect(() => {
    // This correctly populates the form when the user data from context is available or changes.
    if (user) {
      setFormData(JSON.parse(JSON.stringify(user)));
    }
  }, [user]);

  if (!user || !formData) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-100"><p className="text-gray-600">Loading profile...</p></div>;
  }

  const handleStartEditing = (event: React.MouseEvent<HTMLButtonElement>) => { event.preventDefault(); setIsEditing(true); };
  const handleCancelEditing = () => { setIsEditing(false); if (user) { setFormData(JSON.parse(JSON.stringify(user))); } };
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { const { name, value } = event.target; setFormData(prev => { if (!prev) return null; return { ...prev, [name]: value }; }); };
  
  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault(); 
    if (!formData || !user || !updateUser) { return; } 
    setIsLoading(true); 
    const toastId = toast.loading('Updating profile...');

    try { 
      const token = user.token; 
      if (!token) { throw new Error('Session expired. Please login again.'); } 

      const specializationValue = Array.isArray(formData.specialization) 
          ? formData.specialization.join(', ') 
          : (formData.specialization || ''); 

      const serverPayload = { 
        name: formData.name, 
        address: formData.address,
        availability: formData.availability, 
        specialization: specializationValue.split(',').map(s => s.trim()).filter(Boolean) 
      }; 
      
      const response = await axios.put(
        'https://veteritech.onrender.com/auth/profile', 
        serverPayload,
        {
          headers: { 
            'Authorization': `Bearer ${token}`, 
            'Content-Type': 'application/json' 
          },
        }
      );
      
      // --- THE CRITICAL FIX IS HERE ---
      // The screenshot shows the user data is nested inside a "data" property.
      // We must extract the actual user object from the response.
      const updatedUserFromApi = response.data?.data; 

      if (!updatedUserFromApi || !updatedUserFromApi.id) {
        // This is a safety check in case the API response structure is unexpected.
        console.error("Server response did not contain the expected user object.", response.data);
        throw new Error("Failed to process server response.");
      }
      
      // Now, call updateUser with the PURE user object. This will correctly
      // update the React state and save the right object to localStorage.
      updateUser(updatedUserFromApi); 
      
      setIsEditing(false); 
      toast.success('Profile updated successfully!', { id: toastId }); 

    } catch (error: any) { 
      const message = error.response?.data?.message || 'Failed to update profile. Please try again.';
      console.error('Profile update error:', error); 
      toast.error(message, { id: toastId }); 
    } finally { 
      setIsLoading(false); 
    } 
  };

  const handlePasswordChange = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) { return toast.error('All password fields are required.'); }
    if (newPassword !== confirmPassword) { return toast.error('New passwords do not match.'); }
    if (newPassword.length < 6) { return toast.error('New password must be at least 6 characters long.'); }
    setIsPasswordLoading(true);
    const toastId = toast.loading('Updating password...');
    try {
      if (!user?.token) { throw new Error('Authentication token not found.'); }
      const payload = { 
        oldPassword: currentPassword, 
        newPassword 
      };
      await axios.post('https://veteritech.onrender.com/users/change-password', payload, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      toast.success('Password updated successfully!', { id: toastId });
      setIsPasswordModalOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update password. Please try again.';
      toast.error(message, { id: toastId });
    } finally {
      setIsPasswordLoading(false);
    }
  };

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
                  <img className="w-32 h-32 rounded-full border-4 bg-green-950 border-white shadow-lg object-cover" src={user.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=032E15&color=fff&size=128`} alt="Profile"/>
                </div>
                <div className="flex justify-between items-start px-6 pt-6">
                  <div className="mt-16">
                    {isEditing ? (
                      <input type="text" name="name" value={formData.name || ''} onChange={handleInputChange} className="text-3xl font-bold text-gray-800 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>
                    ) : (
                      <h1 className="text-3xl font-bold text-gray-800">{user.name}</h1>
                    )}
                    <p className="text-md text-gray-500 capitalize">{user.role}</p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {isEditing ? (
                      <>
                        <button type="submit" disabled={isLoading} className="flex items-center gap-2 bg-green-900 hover:bg-green-950 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow disabled:opacity-50"><MdSave/> {isLoading ? 'Saving...' : 'Save Changes'}</button>
                        <button type="button" onClick={handleCancelEditing} className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow"><MdCancel/> Cancel</button>
                      </>
                    ) : (
                      <button type="button" onClick={handleStartEditing} className="flex items-center gap-2 bg-green-950 hover:bg-green-800 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow"><MdEdit/> Edit Profile</button>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-8 bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2"> Profile Information </h2>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                  <div className="flex items-start gap-3"><MdEmail className="text-gray-400 mt-1" size={20}/><div><dt className="text-sm font-medium text-gray-500">Email Address</dt><dd className="mt-1 text-md text-gray-900">{user.email}</dd></div></div>
                  <div className="flex items-start gap-3"><MdLocationOn className="text-gray-400 mt-1 flex-shrink-0" size={20}/><div className="w-full"><dt className="text-sm font-medium text-gray-500">Address</dt>{isEditing ? (<input type="text" name="address" value={formData.address || ''} onChange={handleInputChange} className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>) : (<dd className="mt-1 text-md text-gray-900">{user.address || 'Not specified'}</dd>)}</div></div>
                  <div className="flex items-start gap-3"><MdWork className="text-gray-400 mt-1 flex-shrink-0" size={20}/><div className="w-full"><dt className="text-sm font-medium text-gray-500">Specialization</dt>{isEditing ? (<input type="text" name="specialization" value={Array.isArray(formData.specialization) ? formData.specialization.join(', ') : formData.specialization || ''} onChange={handleInputChange} placeholder="e.g. Cattle, Poultry" className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>) : (<dd className="mt-1 text-md text-gray-900">{Array.isArray(user.specialization) && user.specialization.length > 0 ? user.specialization.join(', ') : 'Not specified'}</dd>)}</div></div>
                  <div className="flex items-start gap-3"><MdCalendarToday className="text-gray-400 mt-1 flex-shrink-0" size={20}/><div className="w-full"><dt className="text-sm font-medium text-gray-500">Availability</dt>{isEditing ? (<input type="text" name="availability" value={formData.availability || ''} onChange={handleInputChange} className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>) : (<dd className="mt-1 text-md text-gray-900">{user.availability || 'Not specified'}</dd>)}</div></div>
                </dl>
              </div>
            </form>
            <div className="mt-8 bg-white rounded-lg shadow-md p-6 flex justify-between items-center">
                <div><h2 className="text-xl font-bold text-gray-800">Account Security</h2><p className="text-sm text-gray-500 mt-1">Update your password to keep your account secure.</p></div>
                <button type="button" onClick={() => setIsPasswordModalOpen(true)} className="flex items-center gap-2 px-4 py-2 font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"><MdLock/> Change Password</button>
            </div>
          </div>
        </div>
      </div>
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={() => setIsPasswordModalOpen(false)}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md relative" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b"><h3 className="text-xl font-bold text-gray-800">Change Your Password</h3><button onClick={() => setIsPasswordModalOpen(false)} className="text-gray-500 hover:text-gray-800"><MdClose size={24}/></button></div>
            <div className="p-6">
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div><label className="text-sm font-medium text-gray-700">Current Password</label><input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required/></div>
                <div><label className="text-sm font-medium text-gray-700">New Password</label><input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required/></div>
                <div><label className="text-sm font-medium text-gray-700">Confirm New Password</label><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required/></div>
                <div className="flex justify-end pt-4 gap-3">
                  <button type="button" onClick={() => setIsPasswordModalOpen(false)} className="px-6 py-2 font-semibold text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                  <button type="submit" disabled={isPasswordLoading} className="px-6 py-2 font-semibold text-white bg-green-900 rounded-lg hover:bg-green-800 transition-colors shadow disabled:opacity-50">{isPasswordLoading ? 'Saving...' : 'Save Password'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProfilePage;
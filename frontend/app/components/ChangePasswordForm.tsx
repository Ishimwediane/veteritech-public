// components/ChangePasswordForm.tsx

'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext'; // Adjust path if needed
import axios from 'axios';
import toast from 'react-hot-toast';

export const ChangePasswordForm = () => {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    // 1. Client-side validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      return toast.error('All fields are required.');
    }
    if (newPassword !== confirmPassword) {
      return toast.error('New passwords do not match.');
    }
    if (newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters long.');
    }

    setIsLoading(true);
    const toastId = toast.loading('Updating password...');

    try {
      if (!user?.token) {
        throw new Error('Authentication token not found.');
      }
      
      const payload = {
        currentPassword,
        newPassword,
      };

      // 2. API Call to the new backend endpoint
      await axios.put('https://veteritech.onrender.com/auth/change-password', payload, {
        headers: { Authorization: `Bearer ${user.token}` },
      });

      toast.success('Password updated successfully!', { id: toastId });
      
      // 3. Clear the form on success
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update password. Please try again.';
      toast.error(message, { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-8 bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Change Password</h2>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="text-sm font-medium text-gray-700">Current Password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Confirm New Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"
            required
          />
        </div>
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 font-semibold text-white bg-green-900 rounded-lg hover:bg-green-800 transition-colors shadow disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : 'Save Password'}
          </button>
        </div>
      </form>
    </div>
  );
};
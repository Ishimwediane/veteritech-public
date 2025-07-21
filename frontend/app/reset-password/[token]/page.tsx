'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';

const ResetPasswordPage = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const params = useParams();
  const router = useRouter(); // To redirect the user after success
  const token = params.token as string; // Extracts the token from the URL, e.g., /reset-password/some-long-token

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setMessage('');
    setError('');

    try {
      // This calls your existing 'resetPassword' backend endpoint
      const response = await axios.post(`https://veteritech.onrender.com/auth/reset-password/${token}`, {
        newPassword: password,
      });

      setMessage(response.data.message || 'Password has been reset successfully! Redirecting to login...');
      
      // Redirect to the login page after a short delay
      setTimeout(() => {
        router.push('/auth/login');
      }, 3000);

    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid or expired token. Please request a new link.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Set a New Password</h1>
          <p className="mt-2 text-sm text-gray-600">
            Please enter and confirm your new password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {message && <p className="text-sm text-green-600 text-center font-medium bg-green-50 p-3 rounded-md">{message}</p>}
          {error && <p className="text-sm text-red-600 text-center font-medium bg-red-100 p-3 rounded-md">{error}</p>}
          
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">New Password</label>
            <input
              id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">Confirm New Password</label>
            <input
              id="confirmPassword" type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          
          <div>
            <button type="submit" disabled={loading} className="w-full flex justify-center py-3 px-4 border rounded-md text-white bg-green-700 hover:bg-green-800 disabled:opacity-50">
              {loading ? 'Resetting Password...' : 'Reset Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
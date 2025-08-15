'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import axios from 'axios';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      // This calls your existing 'forgotPassword' backend endpoint
      const response = await axios.post('https://veteritech.onrender.com/auth/forgot-password', { email });

      setMessage(response.data.message || 'Password reset link sent successfully.');
      
    } catch (err: any) {
      setError(err.response?.data?.message || 'An error occurred. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Forgot Your Password?</h1>
          <p className="mt-2 text-sm text-gray-600">
            No problem. Enter your email below and we'll send you a link to reset it.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {message && <p className="text-sm text-green-600 text-center font-medium bg-green-50 p-3 rounded-md">{message}</p>}
          {error && <p className="text-sm text-red-600 text-center font-medium bg-red-100 p-3 rounded-md">{error}</p>}
          
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email address
            </label>
            <div className="mt-1">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
              />
            </div>
          </div>
          
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-700 hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-700 disabled:opacity-50"
            >
              {loading ? 'Sending Link...' : 'Send Reset Link'}
            </button>
          </div>
        </form>

        <p className="text-sm text-center text-gray-600">
          Remembered your password?{' '}
          <Link href="/auth/login" className="font-medium text-green-700 hover:text-green-600">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
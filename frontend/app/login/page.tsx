'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '../context/AuthContext'; 

const LoginPage = () => {
  const { login } = useAuth(); 
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('https://veteritech.onrender.com/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Invalid email or password.');
      }
      
      if (result.data && result.data.user && result.data.token) {
        login(result.data.user, result.data.token);
      } else {
        throw new Error('Invalid response structure from server.');
      }

    } catch (err: any) {
      setError(err.message);
      setIsLoading(false); 
    }
  };

  const handleGoogleSignIn = () => {
    window.location.href = 'https://veteritech.onrender.com/auth/google?redirect=true';
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 bg-cover bg-center"
      style={{ backgroundImage: 'url(/shared-bg.jpg)' }}
    >
      <div className="w-full max-w-md bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 flex flex-col justify-center space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back!</h1>
          <p className="text-gray-600">
            Log in to your <span className="font-semibold text-green-700">Veter-Tech</span> account.
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleLogin}>
          <div>
            <label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full px-3 py-2 mt-1 bg-white/70 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-700"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <div className="flex justify-between items-center">
              <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
              <Link href="/forgot-password" className="text-sm text-green-800 hover:underline">Forgot password?</Link>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full px-3 py-2 mt-1 bg-white/70 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-700"
              placeholder="••••••••"
            />
          </div>
          
          {error && <p className="text-sm text-red-600 text-center font-medium">{error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 font-bold text-white bg-green-800 rounded-md hover:bg-green-900 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-800 disabled:bg-gray-400"
          >
            {isLoading ? 'Logging In...' : 'Log In'}
          </button>
        </form>

        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-gray-400"></div>
          <span className="absolute px-3 text-sm text-gray-600 bg-white/80 backdrop-blur-sm rounded-full">OR</span>
        </div>

        <button onClick={handleGoogleSignIn} className="w-full flex items-center justify-center py-2.5 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-base font-medium text-gray-700">
          <FcGoogle className="w-5 h-5 mr-3" />
          Continue with Google
        </button>

        <p className="text-center text-sm text-gray-600">
          Don't have an account?{' '}
          <Link href="/signup" className="font-medium text-green-800 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
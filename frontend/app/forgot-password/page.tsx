'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircleIcon, EnvelopeIcon } from '@heroicons/react/24/solid';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email) {
      alert('Please enter your email address.');
      return;
    }
    console.log('Password reset requested for:', email);

    setIsSubmitted(true);
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 bg-cover bg-center"
      style={{ backgroundImage: 'url(/shared-bg.jpg)' }}
    >
      <div className="w-full max-w-md bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
        
        {!isSubmitted ? (
          <div className='w-full'>
            <div className="text-center">
              <EnvelopeIcon className="mx-auto h-12 w-12 text-brand-green" />
              <h1 className="mt-4 text-3xl font-bold text-gray-800">
                Forgot Password?
              </h1>
              <p className="mt-2 text-gray-600">
                No problem! Enter your email below and we'll send you a link to reset it.
              </p>
            </div>

            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3 py-3 mt-1 bg-white/70 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
                  placeholder="you@example.com"
                />
              </div>

              <button
  type="submit"
  className="w-full py-3 font-bold text-white bg-green-800 rounded-md hover:bg-green-800 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600"
>
  Send Reset Link
</button>

            </form>

            <p className="mt-8 text-xl text-center text-gray-600">
              Remember your password?{' '}
              <Link href="/login" className="font-medium  text-brand-green  hover:underline">
                Log In
              </Link>
            </p>
          </div>
        ) : (
          <div className="text-center">
            <CheckCircleIcon className="mx-auto h-16 w-16 text-green-500" />
            <h1 className="mt-4 text-3xl font-bold text-gray-800">
              Check Your Inbox!
            </h1>
            <p className="mt-4 text-gray-600">
              We've sent a password reset link to{' '}
              <strong className="text-gray-800">{email}</strong>.
            </p>
            <p className="mt-2 text-sm text-gray-500">
              If you don't see it, please check your spam folder.
            </p>

            <Link
              href="/login"
              className="mt-8 inline-block w-full py-3 font-bold text-white bg-brand-green rounded-md hover:bg-green-800 transition-colors"
            >
              Back to Log In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FcGoogle } from 'react-icons/fc';
import { FaUserMd, FaTractor, FaUser } from 'react-icons/fa';

type Role = 'Veterinary' | 'Farmer' | 'Guest';

const SignUpPage = () => {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const handleSignUp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());
    console.log('Signing up with:', { ...data, role: selectedRole });
    alert(`Account creation for ${data.username} as a ${selectedRole} is in progress!`);
  };

  const handleGoogleSignIn = () => {
    alert('Google sign-in coming soon!');
  };

  const roles = [
    { name: 'Veterinary', icon: <FaUserMd size={32} /> },
    { name: 'Farmer', icon: <FaTractor size={32} /> },
    { name: 'Guest', icon: <FaUser size={32} /> },
  ];

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 bg-cover bg-center"
      style={{ backgroundImage: 'url(/shared-bg.jpg)' }}
    >
      <div className="w-full sm:w-3/4 md:w-1/2 max-w-3xl bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
        {!selectedRole ? (
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-800">Create Your Account</h1>
            <p className="mt-4 text-xl text-gray-600">First, Tell Us Who You Are</p>
            <div className="mt-8 grid grid-cols-1 w-2xl sm:grid-cols-3 gap-4">
              {roles.map((role) => (
                <button
                  key={role.name}
                  onClick={() => setSelectedRole(role.name as Role)}
                  className="flex flex-col items-center justify-center w-full p-4 bg-white/70 text-gray-700 border-2 border-gray-200/80 rounded-lg transition-all duration-300 hover:border-brand-green hover:bg-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-green"
                >
                  <div className="text-brand-green ">{role.icon}</div>
                  <span className="mt-2 text-md font-semibold">{role.name}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-2xl   font-bold text-center text-gray-800">
              Signing up as a <span className="text-brand-green">{selectedRole}</span>
            </h2>
            <form className="mt-8 space-y-6" onSubmit={handleSignUp}>
              <div>
                <label htmlFor="username" className="text-sm font-medium text-gray-700">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  className="w-full px-3 py-2 mt-1 bg-white/70 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
                  placeholder="Your username"
                />
              </div>
              <div>
                <label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full px-3 py-2 mt-1 bg-white/70 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label htmlFor="password" className="text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="w-full px-3 py-2 mt-1 bg-white/70 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
                  placeholder="••••••••"
                />
              </div>
              <button
  type="submit"
  className="w-full px-4 py-3 font-bold text-white rounded-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2"
  style={{ backgroundColor: '#006838' }}
>
  Create Account
</button>

            </form>

            <div className="mt-6 flex justify-center">
             <button
             onClick={handleGoogleSignIn}
              type="button"
           className=" flex items-center w-1/2 justify-center gap-3 px-5 py-3 border border-gray-300 rounded-full text-gray-700 font-semibold hover:bg-gray-100
          focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-green transition-colors duration-200 ease-in-out shadow-sm ">
           <FcGoogle size={24} />
          Continue with Google
          </button>

            </div>

            <div className="mt-6 text-center">
              <button
  onClick={() => setSelectedRole(null)}
  className="text-xl font-medium text-green-800 hover:underline"
>
  Change role selection
</button>

            </div>
          </div>
        )}

        <p className="mt-8  text-center text-2xl text-gray-600">
          Already have an account?{' '}
          <Link href="/login" style={{ color: '#006838' }} className="font-medium hover:underline">
            Log In
       </Link>

        </p>
      </div>
    </div>
  );
};

export default SignUpPage;

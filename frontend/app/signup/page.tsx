'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FcGoogle } from 'react-icons/fc';
import { FaUserMd, FaTractor, FaUser, FaArrowLeft } from 'react-icons/fa';
import { useRouter } from 'next/navigation';

type Role = 'veterinarian' | 'farmer' | 'user';

const specializations = [
  "Animal Production & Health",
  "Veterinary Public Health",
  "Small Animal Medicine",
  "Large Animal Medicine",
  "Poultry Health & Production",
  "Wildlife and Conservation Medicine",
  "Aquatic Animal Health",
  "Veterinary Laboratory Diagnostics",
  "Animal Reproduction and Artificial Insemination"
];

const SignUpPage = () => {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSignUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!selectedRole) {
      setError("Please select a role first.");
      return;
    }
    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());

    if (data.password !== data.confirmPassword) {
      setError("Passwords do not match. Please try again.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('https://veteritech.onrender.com/auth/signup', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password,
          role: selectedRole,
          address: data.address,
          specialization: selectedRole === 'veterinarian' ? data.specialization : undefined,
          availability: selectedRole === 'veterinarian' ? data.availability : undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Failed to register. Please try again.");
        return;
      }

      alert(`Account created successfully! Welcome, ${result.data.user?.name || data.name}. You will now be redirected to the login page.`);
      router.push("/login");

    } catch (err) {
      setError("A network error occurred. Please check your connection and try again.");
      console.error("Signup error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    window.location.href = 'https://veteritech.onrender.com/auth/google';
  };

  const roles = [
    { displayName: 'Veterinary', value: 'veterinarian', icon: <FaUserMd size={32} /> },
    { displayName: 'Farmer', value: 'farmer', icon: <FaTractor size={32} /> },
    { displayName: 'Guest', value: 'user', icon: <FaUser size={32} /> },
  ];

  return (
    <div
  className="relative min-h-screen w-full flex items-center justify-center p-4 bg-cover bg-center"
  style={{ backgroundImage: 'url(/shared-bg.jpg)' }}
>
  {/* Black overlay */}
  <div className="absolute inset-0 bg-black/60 z-0"></div>

  {/* Form content */}
  <div className="relative z-10 w-full max-w-lg bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
    {!selectedRole ? (
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800">Create Your Account</h1>
        <p className="mt-4 text-xl text-gray-600">First, Tell Us Who You Are</p>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {roles.map((role) => (
            <button
              key={role.value}
              onClick={() => setSelectedRole(role.value as Role)}
              className="flex flex-col items-center justify-center w-full p-4 bg-white/70 text-gray-700 border-2 border-transparent rounded-lg transition-all duration-300 hover:border-brand-green hover:bg-white"
            >
              <div className="text-brand-green">{role.icon}</div>
              <span className="mt-2 text-md font-semibold">{role.displayName}</span>
            </button>
          ))}
        </div>
      </div>
    ) : (
      <div>
        <button
          onClick={() => setSelectedRole(null)}
          className="absolute top-6 left-6 text-gray-600 hover:text-brand-green transition-colors"
        >
          <FaArrowLeft size={22} />
        </button>
        <h2 className="text-2xl font-bold text-center text-gray-800">
          Signing up as a{' '}
          <span className="text-brand-green capitalize">{selectedRole}</span>
        </h2>
        <form className="mt-8 space-y-4" onSubmit={handleSignUp}>
          <div>
            <label htmlFor="name" className="text-sm font-medium text-gray-700">
              Full Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              className="w-full px-3 py-2 mt-1 bg-white/70 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
              placeholder="Your full name"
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
              className="w-full px-3 py-2 mt-1 bg-white/70 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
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
              className="w-full px-3 py-2 mt-1 bg-white/70 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
              placeholder="Minimum 6 characters"
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              className="w-full px-3 py-2 mt-1 bg-white/70 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
              placeholder="Repeat your password"
            />
          </div>
          <div>
            <label htmlFor="address" className="text-sm font-medium text-gray-700">
              Address
            </label>
            <input
              id="address"
              name="address"
              type="text"
              required
              className="w-full px-3 py-2 mt-1 bg-white/70 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
              placeholder="Your address"
            />
          </div>

          {selectedRole === 'veterinarian' && (
            <>
              <div>
                <label htmlFor="specialization" className="text-sm font-medium text-gray-700">
                  Specialization
                </label>
                <select
                  id="specialization"
                  name="specialization"
                  required
                  defaultValue=""
                  className="w-full px-3 py-2 mt-1 bg-white/70 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
                >
                  <option value="" disabled>
                    Select specialization
                  </option>
                  {specializations.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="availability" className="text-sm font-medium text-gray-700">
                  Availability
                </label>
                <input
                  id="availability"
                  name="availability"
                  type="text"
                  required
                  className="w-full px-3 py-2 mt-1 bg-white/70 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
                  placeholder="e.g., Mon-Fri 9am-5pm"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full px-4 py-3 bg-green-900 font-bold text-white rounded-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
              loading ? 'bg-green-900 cursor-not-allowed' : 'bg-brand-green hover:bg-green-800'
            }`}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
          {error && (
            <p className="text-center text-red-600 font-medium text-sm mt-2">
              {error}
            </p>
          )}
        </form>

        <div className="flex justify-center"></div>
      </div>
    )}
    <p className="mt-8 text-center text-base text-gray-600">
      Already have an account?{' '}
      <Link href="/login" className="font-medium text-green-800 hover:underline">
        Log In
      </Link>
    </p>
  </div>
</div>

  );
};

export default SignUpPage;

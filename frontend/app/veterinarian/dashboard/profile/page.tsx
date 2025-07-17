'use client';

import React from 'react';

const ProfilePage = () => {
  const vetProfile = {
    name: 'Dr. Jane Doe',
    description: 'Experienced veterinarian specialized in cattle and poultry health. Verified by admin.',
    verified: true,
    location: 'Kigali, Rwanda',
    specialization: ['Cattle', 'Poultry'],
  };

  const handleLogout = () => {
    alert('Logged out! Implement real logout logic here.');
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">

      <div className="max-w-4xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-4">Profile</h2>
        <div className="bg-white shadow rounded-lg p-6">
          <p><span className="font-semibold">Name:</span> {vetProfile.name}</p>
          <p><span className="font-semibold">Description:</span> {vetProfile.description}</p>
          <p>
            <span className="font-semibold">Verified:</span>{' '}
            {vetProfile.verified ? (
              <span className="text-green-600 font-semibold">Yes</span>
            ) : (
              <span className="text-red-600 font-semibold">No</span>
            )}
          </p>
          <p><span className="font-semibold">Location:</span> {vetProfile.location}</p>
          <p>
            <span className="font-semibold">Specialization:</span>{' '}
            {vetProfile.specialization.join(', ')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

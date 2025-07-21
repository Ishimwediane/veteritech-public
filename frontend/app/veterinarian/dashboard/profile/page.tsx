'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import {
  MdEmail,
  MdLocationOn,
  MdWork,
  MdCalendarToday,
  MdEdit,
  MdCameraAlt,
} from 'react-icons/md';

const ProfilePage: React.FC = () => {
  const { user, logout } = useAuth();
  
  // State to hold the image preview URL
  // We'll initialize it with the user's existing photoUrl or null
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Ref to access the hidden file input element
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Set initial image preview when user data is available
  useEffect(() => {
    if (user?.photoUrl) {
      setImagePreview(user.photoUrl);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-600">Loading profile...</p>
      </div>
    );
  }

  // Handle file selection from the input
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Create a temporary URL for the selected image to show a preview
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);

      // Here you would typically upload the file to your server
      // For this example, we'll just log it.
      console.log('Selected file:', file);
      // handleUpload(file); 
    }
  };

  // Trigger the hidden file input when the upload button is clicked
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // Placeholder for actual upload logic
  const handleUpload = async (file: File) => {
    // const formData = new FormData();
    // formData.append('profileImage', file);
    //
    // try {
    //   const response = await fetch('/api/user/upload-photo', {
    //     method: 'POST',
    //     body: formData,
    //     // Add authorization headers if needed
    //   });
    //   const data = await response.json();
    //   // Update user context with the new photoUrl from the response
    //   // updateUser({ ...user, photoUrl: data.photoUrl });
    //   console.log('Upload successful:', data);
    // } catch (error) {
    //   console.error('Upload failed:', error);
    //   // Revert image preview if upload fails
    //   setImagePreview(user.photoUrl || null);
    // }
  };


  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* === Profile Header === */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="h-32 bg-green-700"></div> {/* Header Banner */}
            <div className="p-6 relative">
              {/* Profile Picture */}
              <div className="absolute -mt-20">
                <div className="relative group w-32 h-32">
                  <img
                    className="w-full h-full rounded-full border-4 border-white shadow-lg object-cover"
                    src={imagePreview || `https://ui-avatars.com/api/?name=${user.name}&background=0D8ABC&color=fff&size=128`}
                    alt="Profile"
                  />
                  <button
                    onClick={handleUploadClick}
                    className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Change profile picture"
                  >
                    <MdCameraAlt size={32} />
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className="hidden"
                    accept="image/png, image/jpeg, image/gif"
                  />
                </div>
              </div>

              {/* User Info & Actions */}
              <div className="flex justify-between items-start pt-16">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">{user.name}</h1>
                  <p className="text-md text-gray-500 capitalize">{user.role}</p>
                </div>
                <div className="flex gap-2">
                  <a
                    href="/veterinarian/dashboard/profile/edit"
                    className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow"
                  >
                    <MdEdit />
                    Edit Profile
                  </a>
                  {/* Uncomment if you want the logout button here */}
                  {/* <button
                    onClick={logout}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow"
                  >
                    Logout
                  </button> */}
                </div>
              </div>
            </div>
          </div>

          {/* === Profile Details === */}
          <div className="mt-8 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">
              Profile Information
            </h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
              <div className="flex items-start gap-3">
                <MdEmail className="text-gray-400 mt-1" size={20} />
                <div>
                  <dt className="text-sm font-medium text-gray-500">Email Address</dt>
                  <dd className="mt-1 text-md text-gray-900">{user.email}</dd>
                </div>
              </div>

              {user.address && (
                <div className="flex items-start gap-3">
                  <MdLocationOn className="text-gray-400 mt-1" size={20} />
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Address</dt>
                    <dd className="mt-1 text-md text-gray-900">{user.address}</dd>
                  </div>
                </div>
              )}

              {user.specialization && (
                <div className="flex items-start gap-3">
                  <MdWork className="text-gray-400 mt-1" size={20} />
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Specialization</dt>
                    <dd className="mt-1 text-md text-gray-900">
                      {Array.isArray(user.specialization)
                        ? user.specialization.join(', ')
                        : user.specialization}
                    </dd>
                  </div>
                </div>
              )}

              {user.availability && (
                <div className="flex items-start gap-3">
                  <MdCalendarToday className="text-gray-400 mt-1" size={20} />
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Availability</dt>
                    <dd className="mt-1 text-md text-gray-900">{user.availability}</dd>
                  </div>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
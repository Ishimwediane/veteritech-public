'use client';

import React from 'react';


const CalendarPage = () => {
  const handleLogout = () => {
    alert('Logged out! Implement real logout logic here.');
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
     

      <div className="max-w-4xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-4">Calendar</h2>
        <p className="text-gray-600">
          Here you can integrate a calendar to track your appointments and jobs.
        </p>
        <div className="mt-6 bg-white p-6 rounded-lg shadow border border-gray-200">
          <p className="text-gray-500">[Calendar UI Placeholder]</p>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;

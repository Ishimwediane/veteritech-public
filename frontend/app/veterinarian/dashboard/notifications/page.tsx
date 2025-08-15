'use client';

import React from 'react';


const NotificationsPage = () => {
  const notifications = [
    { id: 1, message: 'New job posted near you.', date: '2025-07-12' },
    { id: 2, message: 'Report sent successfully.', date: '2025-07-10' },
  ];

  const handleLogout = () => {
    alert('Logged out! Implement real logout logic here.');
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      

      <div className="max-w-4xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-4">Notifications</h2>
        {notifications.length === 0 ? (
          <p className="text-gray-600">No notifications.</p>
        ) : (
          <ul className="space-y-3">
            {notifications.map(notif => (
              <li key={notif.id} className="bg-white p-4 rounded-md shadow border border-gray-200">
                <p>{notif.message}</p>
                <p className="text-xs text-gray-500 mt-1">{notif.date}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;

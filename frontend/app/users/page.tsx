'use client';
import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu } from 'lucide-react';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phoneNumber?: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://veteritech-1.onrender.com/users/users')
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Failed to fetch users:', error);
        setLoading(false);
      });
  }, []);

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        {/* Top Navbar */}
        <div className="bg-white shadow px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-green-900">All Users</h2>
          <Menu className="text-green-800 cursor-pointer md:hidden" />
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            {loading ? (
              <p className="text-gray-600">Loading users...</p>
            ) : (
              <table className="w-full table-auto border-collapse">
                <thead>
                  <tr className="bg-green-800 text-white">
                    <th className="px-4 py-2 text-left">ID</th>
                    <th className="px-4 py-2 text-left">Name</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b hover:bg-gray-100">
                      <td className="px-4 py-2">{user.id}</td>
                      <td className="px-4 py-2">{user.name}</td>
                      <td className="px-4 py-2">{user.email}</td>
                      <td className="px-4 py-2 capitalize">{user.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

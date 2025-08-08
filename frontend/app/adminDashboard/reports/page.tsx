"use client";
import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import Sidebar from '../../components/Sidebar';
import { MoreVertical } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Report {
  id: number;
  reporterId: number;
  reportedUserId: number;
  reason: string;
  description: string;
  status: string;
  createdAt: string;
  reporter: {
    id: number;
    name: string;
    email: string;
  };
  reportedUser: {
    id: number;
    name: string;
    email: string;
  };
}

const ReportsPage = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [deactivatingId, setDeactivatingId] = useState<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || user?.role !== "admin") {
        router.push("/login");
        return;
      }
      const fetchReports = async () => {
        setLoading(true);
        setError(null);
        try {
          const token = localStorage.getItem("authToken");
          const res = await fetch(
            "https://veteritech.onrender.com/users/admin/userreports",
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          if (!res.ok) throw new Error("Failed to fetch reports");
          const data = await res.json();
          setReports(Array.isArray(data.data?.reports) ? data.data.reports : []);
        } catch (err: any) {
          setError(err.message || "Unknown error");
        } finally {
          setLoading(false);
        }
      };
      fetchReports();
    }
  }, [isAuthenticated, isLoading, user, router]);

  const handleDeactivate = async (userId: number) => {
    setDeactivatingId(userId);
    try {
      const token = localStorage.getItem("authToken");
      const res = await fetch(`https://veteritech.onrender.com/users/users/${userId}/deactivate`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error('Failed to deactivate user');
      toast.success('User deactivated successfully.');
      setMenuOpenId(null);
      setReports((prev) => prev.map(r => r.reportedUserId === userId ? { ...r, status: 'deactivated' } : r));
    } catch (err: any) {
      toast.error(err.message || 'Failed to deactivate user');
    } finally {
      setDeactivatingId(null);
    }
  };

  const handleActivate = async (userId: number) => {
    setDeactivatingId(userId);
    try {
      const token = localStorage.getItem("authToken");
      const res = await fetch(`https://veteritech.onrender.com/users/users/${userId}/activate`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error('Failed to activate user');
      toast.success('User activated successfully.');
      setMenuOpenId(null);
      setReports((prev) => prev.map(r => r.reportedUserId === userId ? { ...r, status: 'pending' } : r));
    } catch (err: any) {
      toast.error(err.message || 'Failed to activate user');
    } finally {
      setDeactivatingId(null);
    }
  };

  if (isLoading || loading) return <div className="p-8">Loading reports...</div>;
  if (error) return <div className="p-8 text-red-500">Error: {error}</div>;
  if (!isAuthenticated || user?.role !== "admin")
    return <div className="p-8 text-red-500">Unauthorized</div>;

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
<<<<<<< HEAD
      <div className="flex-1 flex flex-col">
        {/* Title Bar */}
        <div className="bg-white shadow px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-green-900">User Reports</h2>
        </div>
        {/* Content */}
        <div className="p-6 overflow-y-auto">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            {reports.length === 0 ? (
              <div className="text-gray-600">No reports found.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-200 transform hover:scale-105 active:scale-100 p-5 flex flex-col relative cursor-pointer"
=======
      <div className="flex-1 flex flex-col w-full">
        {/* Title Bar */}
        <div className="bg-white shadow px-4 lg:px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl lg:text-2xl font-bold text-green-900 pl-8 lg:pl-0">User Reports</h2>
        </div>
        {/* Content */}
        <div className="p-4 lg:p-6 overflow-y-auto flex-1">
          <div className="bg-white p-4 lg:p-6 rounded-lg">
            {reports.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">No reports found.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 border border-gray-200 p-4 lg:p-5 flex flex-col relative cursor-pointer"
>>>>>>> main
                  >
                    {/* Three-dot menu */}
                    <div className="absolute top-2 right-2 z-10">
                      <button
                        onClick={() => setMenuOpenId(menuOpenId === report.id ? null : report.id)}
                        className="p-1 rounded-full hover:bg-green-100 text-green-700"
                        title="Options"
                      >
                        <MoreVertical size={20} />
                      </button>
                      {menuOpenId === report.id && (
                        <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg py-2 z-50 border border-gray-200">
                          <button
                            className={`block w-full text-left px-3 py-1.5 text-xs rounded-md transition-colors duration-150
                              ${report.status === 'deactivated'
                                ? 'bg-red-50 text-red-700 hover:bg-green-100 hover:text-green-800'
                                : 'bg-green-50 text-green-800 hover:bg-green-700 hover:text-white'}
                              disabled:opacity-60`}
                            onClick={() =>
                              report.status === 'deactivated'
                                ? handleActivate(report.reportedUserId)
                                : handleDeactivate(report.reportedUserId)
                            }
                            disabled={deactivatingId === report.reportedUserId}
                          >
                            {deactivatingId === report.reportedUserId
                              ? (report.status === 'deactivated' ? 'Activating...' : 'Deactivating...')
                              : report.status === 'deactivated' ? 'Activate' : 'Deactivate'}
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="mb-2 text-xs text-gray-400">ID: {report.id}</div>
                    <div className="font-bold text-green-900 text-lg mb-1">{report.reporter?.name} <span className="text-xs text-gray-500">({report.reporter?.email})</span></div>
                    <div className="text-gray-700 mb-1 text-sm"><span className="font-medium">Reported:</span> {report.reportedUser?.name} <span className="text-xs text-gray-500">({report.reportedUser?.email})</span></div>
                    <div className="text-sm mb-1"><span className="font-medium">Reason:</span> {report.reason}</div>
                    <div className="text-sm mb-1"><span className="font-medium">Description:</span> {report.description}</div>
                    <div className="text-sm mb-1"><span className="font-medium">Status:</span> <span className={`font-semibold ${report.status === 'pending' ? 'text-yellow-600' : report.status === 'deactivated' ? 'text-red-600' : 'text-green-700'}`}>{report.status}</span></div>
                    <div className="text-xs text-gray-400 mt-2">Created: {new Date(report.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage; 
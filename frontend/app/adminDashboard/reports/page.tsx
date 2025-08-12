'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar'; // Adjust path if necessary
import { MoreVertical, AlertTriangle, Paperclip, UserCheck, UserX, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

// --- TYPE DEFINITION ---
interface Report {
  id: number;
  reason: string;
  description: string;
  status: string;
  createdAt: string;
  photo?: string;
  file?: string;
  reporter: {
    id: number;
    name: string;
    email: string;
  };
  reportedUser: {
    id: number;
    name: string;
    email: string;
    isActive: boolean;
  };
}

// --- MAIN COMPONENT ---
export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);

  const baseUrl = 'https://veteritech.onrender.com';

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("You must be logged in as an admin to view reports.");
      }

      const res = await fetch(`${baseUrl}/users/admin/userreports`, {
          headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch reports from the server.");
      }
      
      setReports(Array.isArray(data.data?.reports) ? data.data.reports : []);

    } catch (err: any) {
      setError(err.message || "An unknown error occurred while fetching reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleToggleStatus = async (userId: number, isActive: boolean) => {
    setActionLoadingId(userId);
    const action = isActive ? 'deactivate' : 'activate';
    const endpoint = `${baseUrl}/users/${userId}/${action}`;

    try {
      const token = localStorage.getItem("authToken");
      if (!token) throw new Error("Authentication token not found.");

      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || `Failed to ${action} user.`);
      }
      
      toast.success(`User ${action}d successfully.`);
      fetchReports(); // Re-fetch all reports to get the updated user status

    } catch (err: any) {
      toast.error(err.message || `Could not ${action} user.`);
    } finally {
      setActionLoadingId(null);
      setMenuOpenId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
        case 'resolved': return 'text-green-600';
        case 'dismissed': return 'text-blue-600';
        case 'pending':
        default:
            return 'text-yellow-600';
    }
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col w-full">
        <div className="bg-white shadow px-4 lg:px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl lg:text-2xl font-bold text-green-900 pl-8 lg:pl-0">User Reports</h2>
        </div>

        <div className="p-4 lg:p-6 overflow-y-auto flex-1">
          <div className="bg-white p-4 lg:p-6 rounded-lg min-h-[300px]">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                <span className="ml-3 text-gray-600">Loading reports...</span>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-600 font-medium">{error}</p>
              </div>
            ) : reports.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">No reports found.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                {reports.map((report) => (
                  <div key={report.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 border border-gray-300 p-4 lg:p-5 flex flex-col relative">
                    <div className="absolute top-2 right-2 z-10">
                      <button onClick={() => setMenuOpenId(menuOpenId === report.id ? null : report.id)} className="p-1 rounded-full hover:bg-green-100 text-green-700" title="Options">
                        <MoreVertical size={20} />
                      </button>
                      {menuOpenId === report.id && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-2 z-50 border border-gray-200">
                          <button
                            className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 ${report.reportedUser.isActive ? 'hover:bg-yellow-50 text-yellow-700' : 'hover:bg-green-50 text-green-700'}`}
                            onClick={() => handleToggleStatus(report.reportedUser.id, report.reportedUser.isActive)}
                            disabled={actionLoadingId === report.reportedUser.id}
                          >
                            {report.reportedUser.isActive ? <UserX size={16} /> : <UserCheck size={16} />}
                            {actionLoadingId === report.reportedUser.id
                              ? (report.reportedUser.isActive ? 'Deactivating...' : 'Activating...')
                              : (report.reportedUser.isActive ? 'Deactivate User' : 'Activate User')}
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="pr-8">
                        <div className="text-sm font-semibold text-green-700 mb-1">{report.reason}</div>
                        <p className="text-xs text-gray-500 mb-3">Report ID: {report.id}</p>
                        <div className="text-sm space-y-1 mb-3">
                            <p><span className="font-medium">Reported User:</span> {report.reportedUser?.name}</p>
                            <p><span className="font-medium">Reported by:</span> {report.reporter?.name}</p>
                        </div>
                        {report.description && (
                            <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded-md border border-gray-200">{report.description}</p>
                        )}
                    </div>
                    
                    {(report.photo || report.file) && (
                        <div className="mt-4 pt-3 border-t border-gray-100">
                            <h5 className="text-xs font-semibold text-gray-500 mb-2 uppercase">Evidence</h5>
                            {report.photo && (
                                <div className="mb-2">
                                <button onClick={() => setFullScreenImage(report.photo!)} title="View full image">
                                    <img src={report.photo} alt="Report evidence" className="rounded-lg w-full h-32 object-cover border-2 border-gray-300 cursor-pointer hover:opacity-80 transition-opacity" />
                                </button>
                                </div>
                            )}
                            {report.file && (
                                <div>
                                <a href={report.file} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center gap-2 text-sm">
                                    <Paperclip size={14} /> View Attached File
                                </a>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="mt-auto pt-3 border-t border-gray-100">
                        <p className="text-sm"><span className="font-medium">Report Status:</span> <span className={`font-semibold capitalize ${getStatusColor(report.status)}`}>{report.status}</span></p>
                        <p className="text-xs text-gray-400 mt-1">On: {new Date(report.createdAt).toLocaleDateString()}</p>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* --- FULL SCREEN IMAGE LIGHTBOX --- */}
      {fullScreenImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity duration-300" 
          onClick={() => setFullScreenImage(null)}
        >
          <img 
            src={fullScreenImage} 
            alt="Full screen evidence" 
            className="max-w-[95vw] max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          <button 
            className="absolute top-5 right-5 p-2 bg-white/70 rounded-full text-black hover:bg-white transition-colors" 
            onClick={() => setFullScreenImage(null)}
          >
            <X size={24} />
          </button>
        </div>
      )}
    </div>
  );
};
'use client';

import React, { useState, useEffect } from 'react';
import { useAuth, User } from '@/app/context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';
import { Mail, MapPin, Briefcase, Calendar, Edit, Save, XCircle, Lock, X, Upload, FileText, Trash, Eye, Download } from 'lucide-react';

const API_BASE_URL = 'https://veteritech.onrender.com';

interface CV {
  id: number;
  userId: number;
  fileUrl: string;
  parsedData: {
    bio: string;
    skills: string[];
    summary: string | null;
    projects: any[];
    education: Array<{
      year: string;
      degree: string;
      institution: string;
    }>;
    experience: Array<{
      title: string;
      company: string;
      endDate: string;
      startDate: string;
      description: string;
    }>;
    certificates: Array<{
      name: string;
      year: string | null;
      issuer: string | null;
    }>;
  };
  createdAt: string;
  updatedAt: string;
}

const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  // Profile states
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<User> | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  // CV Management States
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [isCvUploading, setIsCvUploading] = useState(false);
  const [userCVs, setUserCVs] = useState<CV[]>([]);
  const [isCvModalOpen, setIsCvModalOpen] = useState(false);
  const [selectedCV, setSelectedCV] = useState<CV | null>(null);
  const [isLoadingCVs, setIsLoadingCVs] = useState(false);

  // CV Editing States
  const [isEditingCV, setIsEditingCV] = useState(false);
  const [editingCVData, setEditingCVData] = useState<any>(null);
  const [newSkill, setNewSkill] = useState('');
  const [newEducation, setNewEducation] = useState({ year: '', degree: '', institution: '' });
  const [newExperience, setNewExperience] = useState({ title: '', company: '', startDate: '', endDate: '', description: '' });
  const [newCertificate, setNewCertificate] = useState({ name: '', year: '', issuer: '' });

  useEffect(() => {
    if (user) {
      setFormData(JSON.parse(JSON.stringify(user)));
      if (user.token) {
        fetchUserCVs();
      }
    }
  }, [user]);

  const fetchUserCVs = async () => {
    if (!user?.token) return;

    setIsLoadingCVs(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/my-cvs`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      if (response.data.success && Array.isArray(response.data.data)) {
        setUserCVs(response.data.data);
      } else {
        setUserCVs([]);
      }
    } catch (error) {
      console.error('Error fetching CVs:', error);
      toast.error('Could not fetch your CVs.');
      setUserCVs([]);
    } finally {
      setIsLoadingCVs(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        return toast.error('Please upload a PDF or Word document');
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        return toast.error('File size must be less than 5MB');
      }
      setCvFile(file);
    }
  };

  const handleCVUpload = async () => {
    if (!cvFile || !user?.token) return toast.error('Please select a file to upload');
    setIsCvUploading(true);
    const toastId = toast.loading('Uploading and parsing CV...');
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('cv', cvFile);
      const response = await axios.post(
        `${API_BASE_URL}/upload-ai`,
        uploadFormData,
        {
          headers: {
            'Authorization': `Bearer ${user.token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      if (response.data.success) {
        toast.success('CV uploaded and parsed successfully!', { id: toastId });
        setCvFile(null);
        const fileInput = document.getElementById('cv-file-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        fetchUserCVs();
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to upload CV.';
      toast.error(message, { id: toastId });
    } finally {
      setIsCvUploading(false);
    }
  };

  const handleViewCV = (cvId: number) => {
    // Find the CV object from the already fetched userCVs array
    const cvToView = userCVs.find(cv => cv.id === cvId);
    if (cvToView) {
      setSelectedCV(cvToView); // Set the full CV object
      setIsCvModalOpen(true);
    } else {
      toast.error('CV not found in your list.');
    }
  };

  const handleDeleteCV = async (cvId: number) => {
    if (!user?.token) return;
    if (!window.confirm('Are you sure you want to delete this CV? This action cannot be undone.')) return;
    const toastId = toast.loading('Deleting CV...');
    try {
      await axios.delete(`${API_BASE_URL}/cv/${cvId}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      toast.success('CV deleted successfully!', { id: toastId });
      fetchUserCVs();
      if (selectedCV?.id === cvId) {
        setIsCvModalOpen(false);
        setSelectedCV(null);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to delete CV.';
      toast.error(message, { id: toastId });
    }
  };

  const handleDownloadCV = async (cv: CV) => {
    if (!user?.token) return;
    const toastId = toast.loading('Preparing download...');
    try {
      const response = await axios.get(`${API_BASE_URL}/cv/${cv.id}/download`, {
        headers: { Authorization: `Bearer ${user.token}` },
        responseType: 'blob'
      });
      const originalFilename = cv.fileUrl.split('/').pop() || `cv-${cv.id}.pdf`;
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', originalFilename);
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Download started!', { id: toastId });
    } catch (error: any) {
      toast.error('Failed to download CV.', { id: toastId });
    }
  };

  const handleUpdateCV = async () => {
    if (!user?.token || !selectedCV || !editingCVData) return;
    const toastId = toast.loading('Updating CV...');
    try {
      const response = await axios.put(
        `${API_BASE_URL}/cv/${selectedCV.id}`,
        { parsedData: editingCVData }, // Send the updated parsedData
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      if (response.data.success) {
        toast.success('CV updated successfully!', { id: toastId });
        setSelectedCV(response.data.data);
        setIsEditingCV(false);
        setEditingCVData(null);
        fetchUserCVs();
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update CV.';
      toast.error(message, { id: toastId });
    }
  };

  const handleStartEditing = (event: React.MouseEvent<HTMLButtonElement>) => { event.preventDefault(); setIsEditing(true); };
  const handleCancelEditing = () => { setIsEditing(false); if (user) { setFormData(JSON.parse(JSON.stringify(user))); } };
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { const { name, value } = event.target; setFormData(prev => { if (!prev) return null; return { ...prev, [name]: value }; }); };
  const handleStartEditingCV = () => {
    if (selectedCV) {
      setEditingCVData(JSON.parse(JSON.stringify(selectedCV.parsedData || {})));
      setIsEditingCV(true);
    }
  };
  const handleCancelEditingCV = () => {
    setIsEditingCV(false);
    setEditingCVData(null);
    setNewSkill('');
    setNewEducation({ year: '', degree: '', institution: '' });
    setNewExperience({ title: '', company: '', startDate: '', endDate: '', description: '' });
    setNewCertificate({ name: '', year: '', issuer: '' });
  };
  const handleAddSkill = () => { if (!newSkill.trim() || !editingCVData) return; const updatedSkills = [...(editingCVData.skills || []), newSkill.trim()]; setEditingCVData({ ...editingCVData, skills: updatedSkills }); setNewSkill(''); };
  const handleRemoveSkill = (index: number) => { if (!editingCVData) return; const updatedSkills = editingCVData.skills.filter((_: string, i: number) => i !== index); setEditingCVData({ ...editingCVData, skills: updatedSkills }); };
  const handleAddEducation = () => { if (!newEducation.degree.trim() || !editingCVData) return; const updatedEducation = [...(editingCVData.education || []), { ...newEducation }]; setEditingCVData({ ...editingCVData, education: updatedEducation }); setNewEducation({ year: '', degree: '', institution: '' }); };
  const handleRemoveEducation = (index: number) => { if (!editingCVData) return; const updatedEducation = editingCVData.education.filter((_: any, i: number) => i !== index); setEditingCVData({ ...editingCVData, education: updatedEducation }); };
  const handleAddExperience = () => { if (!newExperience.title.trim() || !editingCVData) return; const updatedExperience = [...(editingCVData.experience || []), { ...newExperience }]; setEditingCVData({ ...editingCVData, experience: updatedExperience }); setNewExperience({ title: '', company: '', startDate: '', endDate: '', description: '' }); };
  const handleRemoveExperience = (index: number) => { if (!editingCVData) return; const updatedExperience = editingCVData.experience.filter((_: any, i: number) => i !== index); setEditingCVData({ ...editingCVData, experience: updatedExperience }); };
  const handleAddCertificate = () => { if (!newCertificate.name.trim() || !editingCVData) return; const updatedCertificates = [...(editingCVData.certificates || []), { ...newCertificate }]; setEditingCVData({ ...editingCVData, certificates: updatedCertificates }); setNewCertificate({ name: '', year: '', issuer: '' }); };
  const handleRemoveCertificate = (index: number) => { if (!editingCVData) return; const updatedCertificates = editingCVData.certificates.filter((_: any, i: number) => i !== index); setEditingCVData({ ...editingCVData, certificates: updatedCertificates }); };
  const handleSave = async (event: React.FormEvent) => { event.preventDefault(); if (!formData || !user || !updateUser) { return; } setIsLoading(true); const toastId = toast.loading('Updating profile...'); try { const token = user.token; if (!token) { throw new Error('Session expired. Please login again.'); } const specializationValue = Array.isArray(formData.specialization) ? formData.specialization.join(', ') : (formData.specialization || ''); const serverPayload = { name: formData.name, address: formData.address, availability: formData.availability, specialization: specializationValue.split(',').map(s => s.trim()).filter(Boolean) }; await axios.put(`${API_BASE_URL}/auth/profile`, serverPayload, { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, }); updateUser(formData); setIsEditing(false); toast.success('Profile updated successfully!', { id: toastId }); } catch (error: any) { const message = error.response?.data?.message || 'Failed to update profile. Please try again.'; console.error('Profile update error:', error); toast.error(message, { id: toastId }); } finally { setIsLoading(false); } };
  const handlePasswordChange = async (event: React.FormEvent) => { event.preventDefault(); if (!currentPassword || !newPassword || !confirmPassword) { return toast.error('All password fields are required.'); } if (newPassword !== confirmPassword) { return toast.error('New passwords do not match.'); } if (newPassword.length < 6) { return toast.error('New password must be at least 6 characters long.'); } setIsPasswordLoading(true); const toastId = toast.loading('Updating password...'); try { if (!user?.token) { throw new Error('Authentication token not found.'); } const payload = { oldPassword: currentPassword, newPassword }; await axios.post(`${API_BASE_URL}/users/change-password`, payload, { headers: { Authorization: `Bearer ${user.token}` }, }); toast.success('Password updated successfully!', { id: toastId }); setIsPasswordModalOpen(false); setCurrentPassword(''); setNewPassword(''); setConfirmPassword(''); } catch (error: any) { const message = error.response?.data?.message || 'Failed to update password. Please try again.'; toast.error(message, { id: toastId }); } finally { setIsPasswordLoading(false); } };

  if (!user || !formData) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-100"><p className="text-gray-600">Loading profile...</p></div>;
  }

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSave}>
              <div className="bg-white rounded-lg shadow-md overflow-hidden relative pb-16">
                <div className="h-32 bg-green-950"></div>
                <div className="absolute top-20 left-6">
                  <img className="w-32 h-32 rounded-full border-4 bg-green-950 border-white shadow-lg object-cover" src={user.photoUrl || `https://ui-avatars.com/api/?name=${user.name}&background=0D8ABC&color=fff&size=128`} alt="Profile"/>
                </div>
                <div className="flex justify-between items-start px-6 pt-6">
                  <div className="mt-16">
                    {isEditing ? (
                      <input type="text" name="name" value={formData.name || ''} onChange={handleInputChange} className="text-3xl font-bold text-gray-800 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>
                    ) : (
                      <h1 className="text-3xl font-bold text-gray-800">{user.name}</h1>
                    )}
                    <p className="text-md text-gray-500 capitalize">{user.role}</p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {isEditing ? (
                      <>
                        <button type="submit" disabled={isLoading} className="flex items-center gap-2 bg-green-900 hover:bg-green-950 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow disabled:opacity-50">
                          <Save/> {isLoading ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button type="button" onClick={handleCancelEditing} className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow">
                          <XCircle/> Cancel
                        </button>
                      </>
                    ) : (
                      <button type="button" onClick={handleStartEditing} className="flex items-center gap-2 bg-green-950 hover:bg-green-800 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow">
                        <Edit/> Edit Profile
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-8 bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2"> Profile Information </h2>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                  <div className="flex items-start gap-3">
                    <Mail className="text-gray-400 mt-1" size={20}/>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Email Address</dt>
                      <dd className="mt-1 text-md text-gray-900">{user.email}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="text-gray-400 mt-1 flex-shrink-0" size={20}/>
                    <div className="w-full">
                      <dt className="text-sm font-medium text-gray-500">Address</dt>
                      {isEditing ? (
                        <input type="text" name="address" value={formData.address || ''} onChange={handleInputChange} className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>
                      ) : (
                        <dd className="mt-1 text-md text-gray-900">{user.address || 'Not specified'}</dd>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Briefcase className="text-gray-400 mt-1 flex-shrink-0" size={20}/>
                    <div className="w-full">
                      <dt className="text-sm font-medium text-gray-500">Specialization</dt>
                      {isEditing ? (
                        <input type="text" name="specialization" value={Array.isArray(formData.specialization) ? formData.specialization.join(', ') : formData.specialization || ''} onChange={handleInputChange} placeholder="e.g. Cattle, Poultry" className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>
                      ) : (
                        <dd className="mt-1 text-md text-gray-900">{Array.isArray(user.specialization) && user.specialization.length > 0 ? user.specialization.join(', ') : 'Not specified'}</dd>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="text-gray-400 mt-1 flex-shrink-0" size={20}/>
                    <div className="w-full">
                      <dt className="text-sm font-medium text-gray-500">Availability</dt>
                      {isEditing ? (
                        <input type="text" name="availability" value={formData.availability || ''} onChange={handleInputChange} className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>
                      ) : (
                        <dd className="mt-1 text-md text-gray-900">{user.availability || 'Not specified'}</dd>
                      )}
                    </div>
                  </div>
                </dl>
              </div>
            </form>
            <div className="mt-8 bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">CV Management</h2>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 mb-6">
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-4">
                    <label htmlFor="cv-file-input" className="cursor-pointer">
                      <span className="mt-2 block text-sm font-semibold text-gray-900">
                        {userCVs.length > 0 ? "Upload another CV" : "Upload your first CV"}
                      </span>
                      <span className="mt-1 block text-xs text-gray-500">
                        PDF or Word documents up to 5MB
                      </span>
                    </label>
                    <input
                      id="cv-file-input"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </div>
                  {cvFile && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-600">Selected: {cvFile.name}</p>
                      <button
                        onClick={handleCVUpload}
                        disabled={isCvUploading}
                        className="mt-2 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                      >
                        <Upload className="mr-2" />
                        {isCvUploading ? 'Uploading...' : 'Upload & Parse CV'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Your Uploaded CVs</h3>
                {isLoadingCVs ? (
                  <p className="text-gray-500">Loading CVs...</p>
                ) : userCVs.length === 0 ? (
                  <p className="text-gray-500">No CVs uploaded yet. Use the section above to upload one.</p>
                ) : (
                  <div className="space-y-3">
                    {userCVs.map((cv) => (
                      <div key={cv.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <FileText className="text-green-600" size={24} />
                          <div>
                            <p className="font-medium text-gray-900">
                              CV uploaded on {new Date(cv.createdAt).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-gray-500">
                              Last updated: {new Date(cv.updatedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleViewCV(cv.id)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                            title="View & Edit CV Details"
                          >
                            <Eye size={20} />
                          </button>
                          <button
                            onClick={() => handleDownloadCV(cv)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-md transition-colors"
                            title="Download Original CV"
                          >
                            <Download size={20} />
                          </button>
                          <button
                            onClick={() => handleDeleteCV(cv.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                            title="Delete CV"
                          >
                            <Trash size={20} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="mt-8 bg-white rounded-lg shadow-md p-6 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Account Security</h2>
                <p className="text-sm text-gray-500 mt-1">Update your password to keep your account secure.</p>
              </div>
              <button type="button" onClick={() => setIsPasswordModalOpen(true)} className="flex items-center gap-2 px-4 py-2 font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                <Lock/> Change Password
              </button>
            </div>
          </div>
        </div>
      </div>
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={() => setIsPasswordModalOpen(false)}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md relative" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-xl font-bold text-gray-800">Change Your Password</h3>
              <button onClick={() => setIsPasswordModalOpen(false)} className="text-gray-500 hover:text-gray-800">
                <X size={24}/>
              </button>
            </div>
            <div className="p-6">
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Current Password</label>
                  <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required/>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">New Password</label>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required/>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Confirm New Password</label>
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required/>
                </div>
                <div className="flex justify-end pt-4 gap-3">
                  <button type="button" onClick={() => setIsPasswordModalOpen(false)} className="px-6 py-2 font-semibold text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                  <button type="submit" disabled={isPasswordLoading} className="px-6 py-2 font-semibold text-white bg-green-900 rounded-lg hover:bg-green-800 transition-colors shadow disabled:opacity-50">{isPasswordLoading ? 'Saving...' : 'Save Password'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {isCvModalOpen && selectedCV && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={() => setIsCvModalOpen(false)}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto relative" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white z-10">
              <h3 className="text-xl font-bold text-gray-800">CV Details</h3>
              <div className="flex gap-2">
                {!isEditingCV ? (
                  <button onClick={handleStartEditingCV} className="flex items-center gap-2 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
                    <Edit size={16} /> Edit Parsed Data
                  </button>
                ) : (
                  <>
                    <button onClick={handleUpdateCV} className="flex items-center gap-2 px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700">
                      <Save size={16} /> Save Changes
                    </button>
                    <button onClick={handleCancelEditingCV} className="flex items-center gap-2 px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700">
                      <XCircle size={16} /> Cancel
                    </button>
                  </>
                )}
                <button onClick={() => setIsCvModalOpen(false)} className="text-gray-500 hover:text-gray-800">
                  <X size={24}/>
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Bio</h4>
                <textarea className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent" rows={3} value={isEditingCV ? (editingCVData?.bio || '') : (selectedCV.parsedData?.bio || '')} readOnly={!isEditingCV} onChange={(e) => isEditingCV && setEditingCVData({ ...editingCVData, bio: e.target.value })} placeholder="Enter your bio..."/>
              </div>
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Skills</h4>
                {isEditingCV && (
                  <div className="mb-4 flex gap-2">
                    <input type="text" value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="Add a new skill..." className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500" onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}/>
                    <button onClick={handleAddSkill} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"> Add </button>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {(isEditingCV ? editingCVData?.skills : selectedCV.parsedData?.skills)?.map((skill: string, index: number) => (
                    <span key={index} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm flex items-center gap-2">
                      {skill} {isEditingCV && (
                        <button onClick={() => handleRemoveSkill(index)} className="text-red-600 hover:text-red-800"> &times; </button>
                      )}
                    </span>
                  )) || <p className="text-gray-500">No skills listed</p>}
                </div>
              </div>
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Education</h4>
                {isEditingCV && (
                  <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input type="text" value={newEducation.degree} onChange={(e) => setNewEducation({ ...newEducation, degree: e.target.value })} placeholder="Degree" className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"/>
                    <input type="text" value={newEducation.institution} onChange={(e) => setNewEducation({ ...newEducation, institution: e.target.value })} placeholder="Institution" className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"/>
                    <div className="flex gap-2">
                      <input type="text" value={newEducation.year} onChange={(e) => setNewEducation({ ...newEducation, year: e.target.value })} placeholder="Year" className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"/>
                      <button onClick={handleAddEducation} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"> Add </button>
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  {(isEditingCV ? editingCVData?.education : selectedCV.parsedData?.education)?.map((edu: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{edu.degree} at {edu.institution}</p>
                        <p className="text-sm text-gray-600">{edu.year}</p>
                      </div>
                      {isEditingCV && (
                        <button onClick={() => handleRemoveEducation(index)} className="text-red-600 hover:text-red-800"> <X size={16} /> </button>
                      )}
                    </div>
                  )) || <p className="text-gray-500">No education listed</p>}
                </div>
              </div>
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Experience</h4>
                {isEditingCV && (
                  <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-2">
                    <input type="text" value={newExperience.title} onChange={(e) => setNewExperience({ ...newExperience, title: e.target.value })} placeholder="Job Title" className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"/>
                    <input type="text" value={newExperience.company} onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })} placeholder="Company" className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"/>
                    <input type="text" value={newExperience.startDate} onChange={(e) => setNewExperience({ ...newExperience, startDate: e.target.value })} placeholder="Start Date (e.g., 2020-01)" className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"/>
                    <div className="flex gap-2">
                      <input type="text" value={newExperience.endDate} onChange={(e) => setNewExperience({ ...newExperience, endDate: e.target.value })} placeholder="End Date (e.g., 2022-12 or Present)" className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"/>
                      <button onClick={handleAddExperience} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"> Add </button>
                    </div>
                    <textarea value={newExperience.description} onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })} placeholder="Description" rows={2} className="col-span-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"/>
                  </div>
                )}
                <div className="space-y-2">
                  {(isEditingCV ? editingCVData?.experience : selectedCV.parsedData?.experience)?.map((exp: any, index: number) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-center">
                        <p className="font-medium">{exp.title} at {exp.company}</p>
                        {isEditingCV && (
                          <button onClick={() => handleRemoveExperience(index)} className="text-red-600 hover:text-red-800"> <X size={16} /> </button>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{exp.startDate} - {exp.endDate}</p>
                      <p className="text-sm text-gray-700 mt-1">{exp.description}</p>
                    </div>
                  )) || <p className="text-gray-500">No experience listed</p>}
                </div>
              </div>
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Certificates</h4>
                {isEditingCV && (
                  <div className="mb-4 flex gap-2">
                    <input type="text" value={newCertificate.name} onChange={(e) => setNewCertificate({ ...newCertificate, name: e.target.value })} placeholder="Certificate Name" className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"/>
                    <input type="text" value={newCertificate.issuer || ''} onChange={(e) => setNewCertificate({ ...newCertificate, issuer: e.target.value })} placeholder="Issuer (Optional)" className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"/>
                    <input type="text" value={newCertificate.year || ''} onChange={(e) => setNewCertificate({ ...newCertificate, year: e.target.value })} placeholder="Year (Optional)" className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"/>
                    <button onClick={handleAddCertificate} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"> Add </button>
                  </div>
                )}
                <div className="space-y-2">
                  {(isEditingCV ? editingCVData?.certificates : selectedCV.parsedData?.certificates)?.map((cert: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{cert.name}</p>
                        <p className="text-sm text-gray-600">
                          {cert.issuer && `Issued by ${cert.issuer}`} {cert.year && `in ${cert.year}`}
                        </p>
                      </div>
                      {isEditingCV && (
                        <button onClick={() => handleRemoveCertificate(index)} className="text-red-600 hover:text-red-800"> <X size={16} /> </button>
                      )}
                    </div>
                  )) || <p className="text-gray-500">No certificates listed</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProfilePage;


'use client';

import React, { useState, useEffect } from 'react';
import { useAuth, User } from '../../../context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';
import {
  MdEmail,
  MdLocationOn,
  MdWork,
  MdCalendarToday,
  MdEdit,
  MdSave,
  MdCancel,
  MdLock,
  MdClose,
  MdUpload,
  MdDescription,
  MdDelete,
  MdVisibility,
  MdDownload,
} from 'react-icons/md';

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

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<User> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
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
    }
  }, [user]);

  useEffect(() => {
    if (user?.token) {
      fetchUserCVs();
    }
  }, [user?.token]);

  const fetchUserCVs = async () => {
    if (!user?.token) return;
    
    setIsLoadingCVs(true);
    try {
      // Fetch all CVs of the authenticated user using the my-cvs endpoint
      const response = await axios.get('https://veteritech.onrender.com/my-cvs', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      
      if (response.data.success) {
        // If the response is an array, use it directly
        if (Array.isArray(response.data.data)) {
          setUserCVs(response.data.data);
        } else {
          // If it's a single CV object, wrap it in an array
          setUserCVs([response.data.data]);
        }
      }
    } catch (error) {
      console.error('Error fetching CVs:', error);
      // If the endpoint doesn't exist, we'll just show empty state
    } finally {
      setIsLoadingCVs(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please upload a PDF or Word document');
        return;
      }
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      setCvFile(file);
    }
  };

  const handleCVUpload = async () => {
    if (!cvFile || !user?.token) {
      toast.error('Please select a file to upload');
      return;
    }

    setIsCvUploading(true);
    const toastId = toast.loading('Uploading and parsing CV...');

    try {
      const formData = new FormData();
      formData.append('cv', cvFile);

      const response = await axios.post(
        'https://veteritech.onrender.com/upload-ai',
        formData,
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
        // Reset file input
        const fileInput = document.getElementById('cv-file-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        // Refresh CV list
        fetchUserCVs();
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to upload CV. Please try again.';
      toast.error(message, { id: toastId });
      console.error('CV upload error:', error);
    } finally {
      setIsCvUploading(false);
    }
  };

  const handleDeleteCV = async (cvId: string) => {
    if (!user?.token) return;

    if (!confirm('Are you sure you want to delete this CV?')) return;

    const toastId = toast.loading('Deleting CV...');

    try {
      await axios.delete(`https://veteritech.onrender.com/cv/${cvId}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      toast.success('CV deleted successfully!', { id: toastId });
      fetchUserCVs();
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to delete CV.';
      toast.error(message, { id: toastId });
    }
  };

  const handleViewCV = async (cvId: string) => {
    if (!user?.token) return;

    try {
      // Get the specific CV by ID using the /cv/cv/:id endpoint
      const response = await axios.get(`https://veteritech.onrender.com/cv/${cvId}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      if (response.data.success) {
        console.log('CV Data received:', response.data.data); // Debug log
        setSelectedCV(response.data.data);
        setIsCvModalOpen(true);
      }
    } catch (error: any) {
      toast.error('Failed to load CV data');
      console.error('Error loading CV:', error);
    }
  };

  const handleDownloadCV = async (cvId: string) => {
    if (!user?.token) return;

    try {
      const response = await axios.get(`https://veteritech.onrender.com/cv/my-cv/download`, {
        headers: { Authorization: `Bearer ${user.token}` },
        responseType: 'blob'
      });

      // Create a download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `cv-${cvId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      toast.error('Failed to download CV');
      console.error('Error downloading CV:', error);
    }
  };

  const handleUpdateCV = async () => {
    if (!user?.token || !selectedCV || !editingCVData) return;

    const toastId = toast.loading('Updating CV...');

    try {
      const response = await axios.put(
        `https://veteritech.onrender.com/cv/${selectedCV.id}`,
        { parsedData: editingCVData },
        {
          headers: { Authorization: `Bearer ${user.token}` }
        }
      );

      if (response.data.success) {
        toast.success('CV updated successfully!', { id: toastId });
        setSelectedCV(response.data.data);
        setIsEditingCV(false);
        setEditingCVData(null);
        fetchUserCVs(); // Refresh the CV list
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update CV.';
      toast.error(message, { id: toastId });
      console.error('CV update error:', error);
    }
  };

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

  const handleAddSkill = () => {
    if (!newSkill.trim() || !editingCVData) return;
    
    const updatedSkills = [...(editingCVData.skills || []), newSkill.trim()];
    setEditingCVData({ ...editingCVData, skills: updatedSkills });
    setNewSkill('');
  };

  const handleRemoveSkill = (index: number) => {
    if (!editingCVData) return;
    
    const updatedSkills = editingCVData.skills.filter((_: string, i: number) => i !== index);
    setEditingCVData({ ...editingCVData, skills: updatedSkills });
  };

  const handleAddEducation = () => {
    if (!newEducation.degree.trim() || !editingCVData) return;
    
    const updatedEducation = [...(editingCVData.education || []), { ...newEducation }];
    setEditingCVData({ ...editingCVData, education: updatedEducation });
    setNewEducation({ year: '', degree: '', institution: '' });
  };

  const handleRemoveEducation = (index: number) => {
    if (!editingCVData) return;
    
    const updatedEducation = editingCVData.education.filter((_: any, i: number) => i !== index);
    setEditingCVData({ ...editingCVData, education: updatedEducation });
  };

  const handleAddExperience = () => {
    if (!newExperience.title.trim() || !editingCVData) return;
    
    const updatedExperience = [...(editingCVData.experience || []), { ...newExperience }];
    setEditingCVData({ ...editingCVData, experience: updatedExperience });
    setNewExperience({ title: '', company: '', startDate: '', endDate: '', description: '' });
  };

  const handleRemoveExperience = (index: number) => {
    if (!editingCVData) return;
    
    const updatedExperience = editingCVData.experience.filter((_: any, i: number) => i !== index);
    setEditingCVData({ ...editingCVData, experience: updatedExperience });
  };

  const handleAddCertificate = () => {
    if (!newCertificate.name.trim() || !editingCVData) return;
    
    const updatedCertificates = [...(editingCVData.certificates || []), { ...newCertificate }];
    setEditingCVData({ ...editingCVData, certificates: updatedCertificates });
    setNewCertificate({ name: '', year: '', issuer: '' });
  };

  const handleRemoveCertificate = (index: number) => {
    if (!editingCVData) return;
    
    const updatedCertificates = editingCVData.certificates.filter((_: any, i: number) => i !== index);
    setEditingCVData({ ...editingCVData, certificates: updatedCertificates });
  };

  if (!user || !formData) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-100"><p className="text-gray-600">Loading profile...</p></div>;
  }

  const handleStartEditing = (event: React.MouseEvent<HTMLButtonElement>) => { event.preventDefault(); setIsEditing(true); };
  const handleCancelEditing = () => { setIsEditing(false); if (user) { setFormData(JSON.parse(JSON.stringify(user))); } };
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { const { name, value } = event.target; setFormData(prev => { if (!prev) return null; return { ...prev, [name]: value }; }); };
  
  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault(); 
    if (!formData || !user || !updateUser) { return; } 
    setIsLoading(true); 
    const toastId = toast.loading('Updating profile...');

    try { 
      const token = user.token; 
      if (!token) { throw new Error('Session expired. Please login again.'); } 

      const specializationValue = Array.isArray(formData.specialization) 
          ? formData.specialization.join(', ') 
          : (formData.specialization || ''); 

      const serverPayload = { 
        name: formData.name, 
        address: formData.address,
        availability: formData.availability, 
        specialization: specializationValue.split(',').map(s => s.trim()).filter(Boolean) 
      }; 
      
      await axios.put(
        'https://veteritech.onrender.com/auth/profile', 
        serverPayload, 
        {
          headers: { 
            'Authorization': `Bearer ${token}`, 
            'Content-Type': 'application/json' 
          },
        }
      );
      updateUser(formData); 
      
      setIsEditing(false); 
      toast.success('Profile updated successfully!', { id: toastId }); 

    } catch (error: any) { 
      const message = error.response?.data?.message || 'Failed to update profile. Please try again.';
      console.error('Profile update error:', error); 
      toast.error(message, { id: toastId }); 
    } finally { 
      setIsLoading(false); 
    } 
  };

  const handlePasswordChange = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) { return toast.error('All password fields are required.'); }
    if (newPassword !== confirmPassword) { return toast.error('New passwords do not match.'); }
    if (newPassword.length < 6) { return toast.error('New password must be at least 6 characters long.'); }
    setIsPasswordLoading(true);
    const toastId = toast.loading('Updating password...');
    try {
      if (!user?.token) { throw new Error('Authentication token not found.'); }
      const payload = { 
        oldPassword: currentPassword, 
        newPassword 
      };
      await axios.post('https://veteritech.onrender.com/users/change-password', payload, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      toast.success('Password updated successfully!', { id: toastId });
      setIsPasswordModalOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update password. Please try again.';
      toast.error(message, { id: toastId });
    } finally {
      setIsPasswordLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSave}>
               <div className="bg-white rounded-lg shadow-md overflow-hidden relative pb-16"><div className="h-32 bg-green-950"></div><div className="absolute top-20 left-6"><img className="w-32 h-32 rounded-full border-4 bg-green-950 border-white shadow-lg object-cover" src={user.photoUrl || `https://ui-avatars.com/api/?name=${user.name}&background=0D8ABC&color=fff&size=128`} alt="Profile"/></div><div className="flex justify-between items-start px-6 pt-6"><div className="mt-16">{isEditing ? (<input type="text" name="name" value={formData.name || ''} onChange={handleInputChange} className="text-3xl font-bold text-gray-800 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>) : (<h1 className="text-3xl font-bold text-gray-800">{user.name}</h1>)}<p className="text-md text-gray-500 capitalize">{user.role}</p></div><div className="flex gap-2 flex-shrink-0">{isEditing ? (<><button type="submit" disabled={isLoading} className="flex items-center gap-2 bg-green-900 hover:bg-green-950 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow disabled:opacity-50"><MdSave/> {isLoading ? 'Saving...' : 'Save Changes'}</button><button type="button" onClick={handleCancelEditing} className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow"><MdCancel/> Cancel</button></>) : (<button type="button" onClick={handleStartEditing} className="flex items-center gap-2 bg-green-950 hover:bg-green-800 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow"><MdEdit/> Edit Profile</button>)}</div></div></div>
              <div className="mt-8 bg-white rounded-lg shadow-md p-6"><h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2"> Profile Information </h2><dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8"><div className="flex items-start gap-3"><MdEmail className="text-gray-400 mt-1" size={20}/><div><dt className="text-sm font-medium text-gray-500">Email Address</dt><dd className="mt-1 text-md text-gray-900">{user.email}</dd></div></div><div className="flex items-start gap-3"><MdLocationOn className="text-gray-400 mt-1 flex-shrink-0" size={20}/><div className="w-full"><dt className="text-sm font-medium text-gray-500">Address</dt>{isEditing ? (<input type="text" name="address" value={formData.address || ''} onChange={handleInputChange} className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>) : (<dd className="mt-1 text-md text-gray-900">{user.address || 'Not specified'}</dd>)}</div></div><div className="flex items-start gap-3"><MdWork className="text-gray-400 mt-1 flex-shrink-0" size={20}/><div className="w-full"><dt className="text-sm font-medium text-gray-500">Specialization</dt>{isEditing ? (<input type="text" name="specialization" value={Array.isArray(formData.specialization) ? formData.specialization.join(', ') : formData.specialization || ''} onChange={handleInputChange} placeholder="e.g. Cattle, Poultry" className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>) : (<dd className="mt-1 text-md text-gray-900">{Array.isArray(user.specialization) && user.specialization.length > 0 ? user.specialization.join(', ') : 'Not specified'}</dd>)}</div></div><div className="flex items-start gap-3"><MdCalendarToday className="text-gray-400 mt-1 flex-shrink-0" size={20}/><div className="w-full"><dt className="text-sm font-medium text-gray-500">Availability</dt>{isEditing ? (<input type="text" name="availability" value={formData.availability || ''} onChange={handleInputChange} className="mt-1 w-full text-md text-gray-900 border-b-2 border-gray-300 focus:border-green-800 outline-none transition"/>) : (<dd className="mt-1 text-md text-gray-900">{user.availability || 'Not specified'}</dd>)}</div></div></dl></div>
            </form>

            {/* CV Management Section */}
            <div className="mt-8 bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">CV Management</h2>
              <p className="text-sm text-gray-500 mb-6">Manage your CV and make it available to potential employers.</p>
              
              {/* CV Upload Section - Only show if no CVs exist */}
              {userCVs.length === 0 && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 mb-6">
                  <div className="text-center">
                    <MdUpload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-4">
                      <label htmlFor="cv-file-input" className="cursor-pointer">
                        <span className="mt-2 block text-sm font-semibold text-gray-900">
                          Upload your CV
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
                          <MdUpload className="mr-2" />
                          {isCvUploading ? 'Uploading...' : 'Upload & Parse CV'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* CV List */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Your CVs</h3>
                {isLoadingCVs ? (
                  <p className="text-gray-500">Loading CVs...</p>
                ) : userCVs.length === 0 ? (
                  <p className="text-gray-500">No CVs uploaded yet. Upload your first CV above.</p>
                ) : (
                  <div className="space-y-3">
                    {userCVs.map((cv) => (
                      <div key={cv.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <MdDescription className="text-green-600" size={24} />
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
                             onClick={() => handleViewCV(cv.id.toString())}
                             className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                             title="View CV"
                           >
                            <MdVisibility size={20} />
                          </button>
                          <button
                            onClick={() => handleDownloadCV(cv.id.toString())}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-md transition-colors"
                            title="Download CV"
                          >
                            <MdDownload size={20} />
                          </button>
                                                     <button
                             onClick={() => handleDeleteCV(cv.id.toString())}
                             className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                             title="Delete CV"
                           >
                            <MdDelete size={20} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 bg-white rounded-lg shadow-md p-6 flex justify-between items-center"><div><h2 className="text-xl font-bold text-gray-800">Account Security</h2><p className="text-sm text-gray-500 mt-1">Update your password to keep your account secure.</p></div><button type="button" onClick={() => setIsPasswordModalOpen(true)} className="flex items-center gap-2 px-4 py-2 font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"><MdLock/> Change Password</button></div>
          </div>
        </div>
      </div>

      {/* Password Change Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={() => setIsPasswordModalOpen(false)}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md relative" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b"><h3 className="text-xl font-bold text-gray-800">Change Your Password</h3><button onClick={() => setIsPasswordModalOpen(false)} className="text-gray-500 hover:text-gray-800"><MdClose size={24}/></button></div>
            <div className="p-6">
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div><label className="text-sm font-medium text-gray-700">Current Password</label><input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required/></div>
                <div><label className="text-sm font-medium text-gray-700">New Password</label><input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required/></div>
                <div><label className="text-sm font-medium text-gray-700">Confirm New Password</label><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 w-full p-2 text-md text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-700 outline-none transition" required/></div>
                <div className="flex justify-end pt-4 gap-3">
                  <button type="button" onClick={() => setIsPasswordModalOpen(false)} className="px-6 py-2 font-semibold text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                  <button type="submit" disabled={isPasswordLoading} className="px-6 py-2 font-semibold text-white bg-green-900 rounded-lg hover:bg-green-800 transition-colors shadow disabled:opacity-50">{isPasswordLoading ? 'Saving...' : 'Save Password'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

       {/* CV View Modal */}
       {isCvModalOpen && selectedCV && (
         <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={() => setIsCvModalOpen(false)}>
           <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto relative" onClick={(e) => e.stopPropagation()}>
             <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white z-10">
               <h3 className="text-xl font-bold text-gray-800">CV Details</h3>
               <div className="flex gap-2">
                 {!isEditingCV ? (
                   <button
                     onClick={handleStartEditingCV}
                     className="flex items-center gap-2 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                   >
                     <MdEdit size={16} />
                     Edit CV
                   </button>
                 ) : (
                   <>
                     <button
                       onClick={handleUpdateCV}
                       className="flex items-center gap-2 px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                     >
                       <MdSave size={16} />
                       Save
                     </button>
                     <button
                       onClick={handleCancelEditingCV}
                       className="flex items-center gap-2 px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
                     >
                       <MdCancel size={16} />
                       Cancel
                     </button>
                   </>
                 )}
                 <button onClick={() => setIsCvModalOpen(false)} className="text-gray-500 hover:text-gray-800">
                   <MdClose size={24}/>
                 </button>
               </div>
             </div>
             <div className="p-6">
               {/* Bio Section */}
               <div className="mb-6">
                 <h4 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Bio</h4>
                 <textarea
                   className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                   rows={3}
                   value={isEditingCV ? (editingCVData?.bio || '') : (selectedCV.parsedData?.bio || '')}
                   readOnly={!isEditingCV}
                   onChange={(e) => isEditingCV && setEditingCVData({ ...editingCVData, bio: e.target.value })}
                   placeholder="Enter your bio..."
                 />
               </div>

               {/* Skills Section */}
               <div className="mb-6">
                 <h4 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Skills</h4>
                 
                 {/* Add new skill form */}
                 {isEditingCV && (
                   <div className="mb-4 flex gap-2">
                     <input
                       type="text"
                       value={newSkill}
                       onChange={(e) => setNewSkill(e.target.value)}
                       placeholder="Add a new skill..."
                       className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                       onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                     />
                     <button
                       onClick={handleAddSkill}
                       className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                     >
                       Add
                     </button>
                   </div>
                 )}
                 
                 <div className="flex flex-wrap gap-2">
                   {(isEditingCV ? editingCVData?.skills : selectedCV.parsedData?.skills)?.map((skill: string, index: number) => (
                     <span key={index} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm flex items-center gap-2">
                       {skill}
                       {isEditingCV && (
                         <button
                           onClick={() => handleRemoveSkill(index)}
                           className="text-red-600 hover:text-red-800"
                         >
                           ×
                         </button>
                       )}
                     </span>
                   )) || <p className="text-gray-500">No skills listed</p>}
                 </div>
               </div>

               {/* Education Section */}
               <div className="mb-6">
                 <h4 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Education</h4>
                 
                 {/* Add new education form */}
                 {isEditingCV && (
                   <div className="mb-4 p-4 border border-gray-200 rounded-lg">
                     <h5 className="font-medium mb-3">Add New Education</h5>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                       <input
                         type="text"
                         value={newEducation.year}
                         onChange={(e) => setNewEducation({ ...newEducation, year: e.target.value })}
                         placeholder="Year"
                         className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                       />
                       <input
                         type="text"
                         value={newEducation.degree}
                         onChange={(e) => setNewEducation({ ...newEducation, degree: e.target.value })}
                         placeholder="Degree"
                         className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                       />
                       <input
                         type="text"
                         value={newEducation.institution}
                         onChange={(e) => setNewEducation({ ...newEducation, institution: e.target.value })}
                         placeholder="Institution"
                         className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                       />
                     </div>
                     <button
                       onClick={handleAddEducation}
                       className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                     >
                       Add Education
                     </button>
                   </div>
                 )}
                 
                 <div className="space-y-4">
                   {(isEditingCV ? editingCVData?.education : selectedCV.parsedData?.education)?.map((edu: any, index: number) => (
                     <div key={index} className="p-4 border border-gray-200 rounded-lg">
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                           <input
                             type="text"
                             className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                             value={edu.year || ''}
                             readOnly={!isEditingCV}
                           />
                         </div>
                         <div className="md:col-span-2">
                           <label className="block text-sm font-medium text-gray-700 mb-1">Degree</label>
                           <input
                             type="text"
                             className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                             value={edu.degree || ''}
                             readOnly={!isEditingCV}
                           />
                         </div>
                         <div className="md:col-span-3">
                           <label className="block text-sm font-medium text-gray-700 mb-1">Institution</label>
                           <input
                             type="text"
                             className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                             value={edu.institution || ''}
                             readOnly={!isEditingCV}
                           />
                         </div>
                       </div>
                       {isEditingCV && (
                         <div className="mt-3 flex justify-end">
                           <button
                             onClick={() => handleRemoveEducation(index)}
                             className="px-3 py-1 text-red-600 hover:text-red-800 text-sm"
                           >
                             Remove
                           </button>
                         </div>
                       )}
                     </div>
                   )) || <p className="text-gray-500">No education information available</p>}
                 </div>
               </div>

               {/* Experience Section */}
               <div className="mb-6">
                 <h4 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Experience</h4>
                 
                 {/* Add new experience form */}
                 {isEditingCV && (
                   <div className="mb-4 p-4 border border-gray-200 rounded-lg">
                     <h5 className="font-medium mb-3">Add New Experience</h5>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                       <input
                         type="text"
                         value={newExperience.title}
                         onChange={(e) => setNewExperience({ ...newExperience, title: e.target.value })}
                         placeholder="Job Title"
                         className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                       />
                       <input
                         type="text"
                         value={newExperience.company}
                         onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
                         placeholder="Company"
                         className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                       />
                       <input
                         type="text"
                         value={newExperience.startDate}
                         onChange={(e) => setNewExperience({ ...newExperience, startDate: e.target.value })}
                         placeholder="Start Date"
                         className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                       />
                       <input
                         type="text"
                         value={newExperience.endDate}
                         onChange={(e) => setNewExperience({ ...newExperience, endDate: e.target.value })}
                         placeholder="End Date"
                         className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                       />
                     </div>
                     <textarea
                       value={newExperience.description}
                       onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
                       placeholder="Job Description"
                       rows={3}
                       className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 mb-3"
                     />
                     <button
                       onClick={handleAddExperience}
                       className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                     >
                       Add Experience
                     </button>
                   </div>
                 )}
                 
                 <div className="space-y-4">
                   {(isEditingCV ? editingCVData?.experience : selectedCV.parsedData?.experience)?.map((exp: any, index: number) => (
                     <div key={index} className="p-4 border border-gray-200 rounded-lg">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                         <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                           <input
                             type="text"
                             className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                             value={exp.title || ''}
                             readOnly={!isEditingCV}
                           />
                         </div>
                         <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                           <input
                             type="text"
                             className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                             value={exp.company || ''}
                             readOnly={!isEditingCV}
                           />
                         </div>
                         <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                           <input
                             type="text"
                             className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                             value={exp.startDate || ''}
                             readOnly={!isEditingCV}
                           />
                         </div>
                         <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                           <input
                             type="text"
                             className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                             value={exp.endDate || ''}
                             readOnly={!isEditingCV}
                           />
                         </div>
                       </div>
                       <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                         <textarea
                           className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                           rows={3}
                           value={exp.description || ''}
                           readOnly={!isEditingCV}
                         />
                       </div>
                       {isEditingCV && (
                         <div className="mt-3 flex justify-end">
                           <button
                             onClick={() => handleRemoveExperience(index)}
                             className="px-3 py-1 text-red-600 hover:text-red-800 text-sm"
                           >
                             Remove
                           </button>
                         </div>
                       )}
                     </div>
                   )) || <p className="text-gray-500">No experience information available</p>}
                 </div>
               </div>

               {/* Certificates Section */}
               <div className="mb-6">
                 <h4 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Certificates</h4>
                 
                 {/* Add new certificate form */}
                 {isEditingCV && (
                   <div className="mb-4 p-4 border border-gray-200 rounded-lg">
                     <h5 className="font-medium mb-3">Add New Certificate</h5>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                       <div className="md:col-span-2">
                         <input
                           type="text"
                           value={newCertificate.name}
                           onChange={(e) => setNewCertificate({ ...newCertificate, name: e.target.value })}
                           placeholder="Certificate Name"
                           className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                         />
                       </div>
                       <div>
                         <input
                           type="text"
                           value={newCertificate.year}
                           onChange={(e) => setNewCertificate({ ...newCertificate, year: e.target.value })}
                           placeholder="Year"
                           className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                         />
                       </div>
                       <div className="md:col-span-3">
                         <input
                           type="text"
                           value={newCertificate.issuer}
                           onChange={(e) => setNewCertificate({ ...newCertificate, issuer: e.target.value })}
                           placeholder="Issuer"
                           className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                         />
                       </div>
                     </div>
                     <button
                       onClick={handleAddCertificate}
                       className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                     >
                       Add Certificate
                     </button>
                   </div>
                 )}
                 
                 <div className="space-y-4">
                   {(isEditingCV ? editingCVData?.certificates : selectedCV.parsedData?.certificates)?.map((cert: any, index: number) => (
                     <div key={index} className="p-4 border border-gray-200 rounded-lg">
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <div className="md:col-span-2">
                           <label className="block text-sm font-medium text-gray-700 mb-1">Certificate Name</label>
                           <input
                             type="text"
                             className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                             value={cert.name || ''}
                             readOnly={!isEditingCV}
                           />
                         </div>
                         <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                           <input
                             type="text"
                             className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                             value={cert.year || ''}
                             readOnly={!isEditingCV}
                           />
                         </div>
                         <div className="md:col-span-3">
                           <label className="block text-sm font-medium text-gray-700 mb-1">Issuer</label>
                           <input
                             type="text"
                             className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                             value={cert.issuer || ''}
                             readOnly={!isEditingCV}
                           />
                         </div>
                       </div>
                       {isEditingCV && (
                         <div className="mt-3 flex justify-end">
                           <button
                             onClick={() => handleRemoveCertificate(index)}
                             className="px-3 py-1 text-red-600 hover:text-red-800 text-sm"
                           >
                             Remove
                           </button>
                         </div>
                       )}
                     </div>
                   )) || <p className="text-gray-500">No certificates available</p>}
                 </div>
               </div>

               <div className="flex justify-end gap-3">
                 <button
                   onClick={() => handleDownloadCV(selectedCV.id.toString())}
                   className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700"
                 >
                   <MdDownload className="mr-2" />
                   Download CV
                 </button>
               </div>
             </div>
           </div>
         </div>
       )}
    </>
  );
};

export default ProfilePage; 
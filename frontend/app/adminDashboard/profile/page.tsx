'use client';

import React, { useState, useEffect, FormEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth, User } from '@/app/context/AuthContext';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import {
  LayoutDashboard, Users, BarChart, Menu, LogOut, PackageCheck,
  FileText, Stethoscope, X, UserCircle, Mail, Edit, Save,
  XCircle, Lock, Phone,
} from 'lucide-react';

const API_BASE_URL = 'https://veteritech.onrender.com';

// --- Sidebar Component (No changes needed here) ---
const Sidebar = () => {
    const [expanded, setExpanded] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();

    const menuItems = [
      { icon: <LayoutDashboard size={20} />, label: 'Dashboard', href: '/adminDashboard/admin' },
      { icon: <Users size={20} />, label: 'Users', href: '/adminDashboard/users' },
      { icon: <Stethoscope size={20} />, label: 'Veterinarians', href: '/adminDashboard/veterinarians' },
      { icon: <BarChart size={20} />, label: 'Reports', href: '/adminDashboard/reports' },
      { icon: <PackageCheck size={20} />, label: 'Products', href: '/adminDashboard/products' },
      { icon: <FileText size={20} />, label: 'Jobs', href: '/adminDashboard/jobs' },
    ];
    const bottomMenuItems = [{ icon: <UserCircle size={20} />, label: 'Profile', href: '/adminDashboard/profile' }];
    
    const handleLogout = () => { localStorage.removeItem('authToken'); router.push('/login'); };
    const isActive = (href: string) => pathname === href;

    return (
      <>
        <div className="lg:hidden fixed top-4 left-4 z-50">
          <button onClick={() => setMobileMenuOpen(true)} className="bg-[#2d2f16] text-white p-2 rounded-md shadow-lg"><Menu size={20} /></button>
        </div>
        {mobileMenuOpen && <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setMobileMenuOpen(false)} />}
        
        <aside className={`flex flex-col justify-between h-screen text-white transition-all duration-300 shadow-lg ${expanded ? 'w-64' : 'w-20'} ${mobileMenuOpen ? 'fixed left-0 top-0 z-50' : 'fixed -translate-x-full lg:static lg:translate-x-0'}`} style={{ backgroundColor: '#2d2f16' }}>
          <div>
            <div className="flex items-center justify-between p-4 h-20">
              <h1 className={`text-xl font-bold transition-opacity duration-200 overflow-hidden ${!expanded && 'w-0 opacity-0'}`}>Afrinota</h1>
              <button onClick={() => setExpanded(p => !p)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 hidden lg:block"><Menu size={20} /></button>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 lg:hidden"><X size={20} /></button>
            </div>
            <nav className="flex-1 px-3 mt-2 space-y-2">
              {menuItems.map(item => (
                <Link key={item.label} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                  <div className={`flex items-center gap-4 p-3 rounded-md cursor-pointer transition-colors ${isActive(item.href) ? 'bg-white/20' : 'hover:bg-white/10'}`}>
                    {item.icon} <span className={`transition-opacity duration-200 ${!expanded && 'hidden'}`}>{item.label}</span>
                  </div>
                </Link>
              ))}
            </nav>
          </div>
          <div className="p-3 border-t border-white/10">
            {bottomMenuItems.map(item => (
              <Link key={item.label} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                <div className={`flex items-center gap-4 p-3 rounded-md cursor-pointer transition-colors ${isActive(item.href) ? 'bg-white/20' : 'hover:bg-white/10'}`}>
                  {item.icon} <span className={`transition-opacity duration-200 ${!expanded && 'hidden'}`}>{item.label}</span>
                </div>
              </Link>
            ))}
            <div onClick={handleLogout} className="flex items-center gap-4 p-3 rounded-md cursor-pointer hover:bg-white/10">
              <LogOut size={20} /> <span className={`transition-opacity duration-200 ${!expanded && 'hidden'}`}>Logout</span>
            </div>
          </div>
        </aside>
      </>
    );
};


// --- Main Page Component ---
export default function AdminProfilePage() {
    const { user, updateUser } = useAuth(); // Keep using auth for token and updating context
    
    // <-- CHANGED: New state to hold the complete profile data fetched specifically for this page
    const [profileData, setProfileData] = useState<User | null>(null);
    const [isPageLoading, setIsPageLoading] = useState(true); // <-- CHANGED: New loading state for the page

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<Partial<User> | null>(null);
    const [isLoading, setIsLoading] = useState(false);
  
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  
    // <-- CHANGED: This useEffect fetches fresh, complete data for this page only
    useEffect(() => {
        const fetchProfile = async () => {
            if (user?.token) {
                setIsPageLoading(true);
                try {
                    const response = await axios.get(`${API_BASE_URL}/auth/profile`, {
                        headers: { 'Authorization': `Bearer ${user.token}` }
                    });
                    // Get the user data from the correct nested path
                    const fullUserData = response.data.data.user;
                    setProfileData(fullUserData);
                    setFormData(JSON.parse(JSON.stringify(fullUserData))); // Initialize form with correct data
                } catch (error) {
                    toast.error("Failed to load profile data.");
                } finally {
                    setIsPageLoading(false);
                }
            }
        };

        fetchProfile();
    }, [user?.token]); // Rerun this effect if the user token becomes available

    const handleCancelEdit = () => { // <-- NEW: Function to correctly cancel an edit
        setIsEditing(false);
        if (profileData) {
            setFormData(JSON.parse(JSON.stringify(profileData))); // Reset form to original data
        }
    };
  
    const handleSaveProfile = async (event: FormEvent) => {
        event.preventDefault();
        if (!formData || !user?.token || !updateUser) return;
        setIsLoading(true);
        const toastId = toast.loading('Updating profile...');
        try {
            const serverPayload = { 
                name: formData.name,
                phoneNumber: formData.phoneNumber 
            };
            await axios.put(`${API_BASE_URL}/auth/profile`, serverPayload, { headers: { 'Authorization': `Bearer ${user.token}` } });
            
            // <-- CHANGED: Update both local state and the global context
            setProfileData(prevData => ({ ...prevData!, ...formData }));
            updateUser({ ...user, ...formData }); // Update context so other pages see the change

            setIsEditing(false);
            toast.success('Profile updated successfully!', { id: toastId });
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to update profile.', { id: toastId });
        } finally {
            setIsLoading(false);
        }
    };
  
    const handlePasswordChange = async (event: FormEvent) => {
      // ... (This function remains unchanged)
      event.preventDefault();
      if (newPassword !== confirmPassword) return toast.error('Passwords do not match.');
      setIsPasswordLoading(true);
      const toastId = toast.loading('Updating password...');
      try {
        const payload = { oldPassword: currentPassword, newPassword };
        await axios.post(`${API_BASE_URL}/users/change-password`, payload, { headers: { Authorization: `Bearer ${user?.token}` } });
        toast.success('Password updated!', { id: toastId });
        setIsPasswordModalOpen(false);
        setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Failed to update password.', { id: toastId });
      } finally {
        setIsPasswordLoading(false);
      }
    };

    // <-- CHANGED: Updated loading state check
    if (isPageLoading || !profileData || !user) {
        return (
          <div className="flex h-screen bg-gray-100">
            <Sidebar />
            <div className="flex-1 flex items-center justify-center">Loading Profile...</div>
          </div>
        );
    }
  
    return (
      <>
        <Toaster position="top-right" />
        <div className="flex h-screen bg-gray-100">
            <Sidebar />
            <div className="flex-1 flex flex-col w-full">
                <header className="bg-white shadow px-4 lg:px-6 py-4 flex justify-between items-center">
                    <h2 className="text-xl lg:text-2xl font-bold text-gray-800">My Profile</h2>
                    <div className="flex items-center gap-2">
                        {/* Use profileData for the avatar name for consistency */}
                        <img src={profileData.photoUrl || `https://ui-avatars.com/api/?name=${profileData.name}&background=2d2f16&color=fff`} alt="Avatar" className="w-10 h-10 rounded-full" />
                        <div>
                            {/* Use profileData for display */}
                            <p className="font-semibold text-gray-800 text-sm">{profileData.name}</p>
                            <p className="text-xs text-gray-500 capitalize">{profileData.role}</p>
                        </div>
                    </div>
                </header>

                <main className="p-4 lg:p-6 overflow-y-auto flex-1">
                    <div className="max-w-4xl mx-auto space-y-8">
                        <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-lg shadow-md">
                            <div className="flex justify-between items-center border-b pb-4 mb-6">
                                <h3 className="text-lg font-bold text-gray-800">Personal Information</h3>
                                {isEditing ? (
                                    <div className="flex gap-2">
                                        <button type="submit" disabled={isLoading} className="flex items-center gap-2 bg-[#2d2f16] text-white px-3 py-1.5 rounded-lg text-sm"><Save size={16} />{isLoading ? 'Saving...' : 'Save'}</button>
                                        {/* <-- CHANGED: Use the new cancel handler */}
                                        <button type="button" onClick={handleCancelEdit} className="flex items-center gap-2 bg-gray-500 text-white px-3 py-1.5 rounded-lg text-sm"><XCircle size={16}/>Cancel</button>
                                    </div>
                                ) : (
                                    <button type="button" onClick={() => setIsEditing(true)} className="flex items-center gap-2 bg-[#2d2f16] text-white px-3 py-1.5 rounded-lg text-sm"><Edit size={16}/>Edit</button>
                                )}
                            </div>
                            <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                                <div>
                                    <dt className="text-sm font-medium text-gray-500 flex items-center gap-2"><UserCircle size={16}/>Full Name</dt>
                                    {isEditing ? (
                                        <input type="text" value={formData.name || ''} onChange={(e) => setFormData({...formData, name: e.target.value})} className="mt-1 w-full p-2 border rounded-md"/>
                                    ) : ( /* <-- CHANGED: Read from profileData */ <dd className="mt-1 text-md text-gray-900">{profileData.name}</dd> )}
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500 flex items-center gap-2"><Mail size={16}/>Email Address</dt>
                                    {/* <-- CHANGED: Read from profileData */ }
                                    <dd className="mt-1 text-md text-gray-500">{profileData.email} (cannot be changed)</dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500 flex items-center gap-2"><Phone size={16}/>Phone Number</dt>
                                    {isEditing ? (
                                        <input type="tel" value={formData.phoneNumber || ''} onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} className="mt-1 w-full p-2 border rounded-md" placeholder="e.g., +250788123456"/>
                                    ) : ( /* <-- CHANGED: Read from profileData */ <dd className="mt-1 text-md text-gray-900">{profileData.phoneNumber || 'Not specified'}</dd> )}
                                </div>
                            </dl>
                        </form>

                        <div className="bg-white p-6 rounded-lg shadow-md">
                            {/* ... (No changes in this section) ... */}
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800">Account Security</h3>
                                    <p className="text-sm text-gray-500 mt-1">Manage your password to keep your account secure.</p>
                                </div>
                                <button onClick={() => setIsPasswordModalOpen(true)} className="flex items-center gap-2 px-4 py-2 font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm"><Lock size={16}/>Change Password</button>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>

        {/* Password Change Modal (No changes here) */}
        {isPasswordModalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={() => setIsPasswordModalOpen(false)}>
                <div className="bg-white rounded-lg shadow-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-between items-center p-4 border-b">
                        <h3 className="text-xl font-bold">Change Password</h3>
                        <button onClick={() => setIsPasswordModalOpen(false)} className="text-gray-500 hover:text-gray-800"><X size={24} /></button>
                    </div>
                    <form onSubmit={handlePasswordChange} className="p-6 space-y-4">
                        <div><label className="text-sm font-medium">Current Password</label><input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1 w-full p-2 border rounded-md" required /></div>
                        <div><label className="text-sm font-medium">New Password</label><input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 w-full p-2 border rounded-md" required /></div>
                        <div><label className="text-sm font-medium">Confirm New Password</label><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 w-full p-2 border rounded-md" required /></div>
                        <div className="flex justify-end pt-4 gap-3">
                            <button type="button" onClick={() => setIsPasswordModalOpen(false)} className="px-6 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">Cancel</button>
                            <button type="submit" disabled={isPasswordLoading} className="px-6 py-2 text-white bg-[#2d2f16] rounded-lg hover:bg-opacity-90 disabled:opacity-50">{isPasswordLoading ? 'Saving...' : 'Save'}</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
      </>
    );
}
'use client';

import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Edit, Trash2, Plus } from "lucide-react";
import { Toaster, toast } from 'react-hot-toast';

// Type definitions
interface Testimony {
  id: number;
  name: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface FAQ {
  id: number;
  question: string;
  answer: string;
  createdAt: string;
  updatedAt: string;
}

interface TeamMember {
  id: number;
  name: string;
  title: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({ users: 0, products: 0, productClicks: 0 });
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState("");

  // Testimonies state
  const [testimonies, setTestimonies] = useState<Testimony[]>([]);
  const [loadingTestimonies, setLoadingTestimonies] = useState(true);
  const [testimonyModal, setTestimonyModal] = useState(false);
  const [testimonyForm, setTestimonyForm] = useState({ id: null as number | null, name: "", content: "" });
  const [testimonyEditMode, setTestimonyEditMode] = useState(false);

  // FAQ state
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loadingFaqs, setLoadingFaqs] = useState(true);
  const [faqModal, setFaqModal] = useState(false);
  const [faqForm, setFaqForm] = useState({ id: null as number | null, question: "", answer: "" });
  const [faqEditMode, setFaqEditMode] = useState(false);

  // Team state
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(true);
  const [teamModal, setTeamModal] = useState(false);
  const [teamForm, setTeamForm] = useState({ id: null as number | null, name: "", title: "", image: "" });
  const [teamEditMode, setTeamEditMode] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!user || user.role !== "admin") {
        router.push("/login");
      }
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const fetchStats = async () => {
      setLoadingStats(true);
      setStatsError("");
      try {
        const token = localStorage.getItem("authToken");
        const response = await fetch("https://veteritech.onrender.com/stats/summary", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to fetch stats");
        }
        setStats({
          users: result.data.users || 0,
          products: result.data.products || 0,
          productClicks: result.data.productClicks || 0,
        });
      } catch (err) {
        setStatsError((err as Error).message || "Failed to fetch stats");
      } finally {
        setLoadingStats(false);
      }
    };
    if (user && user.role === "admin") {
      fetchStats();
    }
  }, [user]);

  // Fetch Testimonies
  useEffect(() => {
    if (user && user.role === "admin") {
      setLoadingTestimonies(true);
      fetch("https://veteritech.onrender.com/testimonies/testimonies")
        .then((res) => res.json())
        .then((data) => setTestimonies(data.testimonies || []))
        .finally(() => setLoadingTestimonies(false));
    }
  }, [user]);

  // Fetch FAQs
  useEffect(() => {
    if (user && user.role === "admin") {
      setLoadingFaqs(true);
      fetch("https://veteritech.onrender.com/faqs/faqs")
        .then((res) => res.json())
        .then((data) => setFaqs(data.faqs || []))
        .finally(() => setLoadingFaqs(false));
    }
  }, [user]);

  // Fetch Team
  useEffect(() => {
    if (user && user.role === "admin") {
      setLoadingTeam(true);
      fetch("https://veteritech.onrender.com/team/team")
        .then((res) => res.json())
        .then((data) => setTeam(data.members || []))
        .finally(() => setLoadingTeam(false));
    }
  }, [user]);

  // CRUD handlers for Testimonies
  const handleTestimonySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = testimonyEditMode ? "PUT" : "POST";
    const url = testimonyEditMode
      ? `https://veteritech.onrender.com/testimonies/testimonies/${testimonyForm.id}`
      : "https://veteritech.onrender.com/testimonies/testimonies";
    const token = localStorage.getItem("authToken");
    await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: testimonyForm.name, content: testimonyForm.content }),
    });
    setTestimonyModal(false);
    setTestimonyForm({ id: null, name: "", content: "" });
    setTestimonyEditMode(false);
    // Refresh
    setLoadingTestimonies(true);
    fetch("https://veteritech.onrender.com/testimonies/testimonies")
      .then((res) => res.json())
      .then((data) => setTestimonies(data.testimonies || []))
      .finally(() => setLoadingTestimonies(false));
  };
  const handleTestimonyEdit = (t: Testimony) => {
    setTestimonyForm(t);
    setTestimonyEditMode(true);
    setTestimonyModal(true);
  };
  const handleTestimonyDelete = async (id: number) => {
    const token = localStorage.getItem("authToken");
    await fetch(`https://veteritech.onrender.com/testimonies/testimonies/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    setTestimonies(testimonies.filter((t) => t.id !== id));
  };

  // CRUD handlers for FAQs
  const handleFaqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = faqEditMode ? "PUT" : "POST";
    const url = faqEditMode
      ? `https://veteritech.onrender.com/faqs/faqs/${faqForm.id}`
      : "https://veteritech.onrender.com/faqs/faqs";
    const token = localStorage.getItem("authToken");
    await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ question: faqForm.question, answer: faqForm.answer }),
    });
    setFaqModal(false);
    setFaqForm({ id: null, question: "", answer: "" });
    setFaqEditMode(false);
    setLoadingFaqs(true);
    fetch("https://veteritech.onrender.com/faqs/faqs")
      .then((res) => res.json())
      .then((data) => setFaqs(data.faqs || []))
      .finally(() => setLoadingFaqs(false));
  };
  const handleFaqEdit = (f: FAQ) => {
    setFaqForm(f);
    setFaqEditMode(true);
    setFaqModal(true);
  };
  const handleFaqDelete = async (id: number) => {
    const token = localStorage.getItem("authToken");
    await fetch(`https://veteritech.onrender.com/faqs/faqs/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    setFaqs(faqs.filter((f) => f.id !== id));
  };

  // CRUD handlers for Team
  const handleTeamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = teamEditMode ? "PUT" : "POST";
    const url = teamEditMode
      ? `https://veteritech.onrender.com/team/team/${teamForm.id}`
      : "https://veteritech.onrender.com/team/team";
    const token = localStorage.getItem("authToken");
    await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: teamForm.name, title: teamForm.title, image: teamForm.image }),
    });
    setTeamModal(false);
    setTeamForm({ id: null, name: "", title: "", image: "" });
    setTeamEditMode(false);
    setLoadingTeam(true);
    fetch("https://veteritech.onrender.com/team/team")
      .then((res) => res.json())
      .then((data) => setTeam(data.members || []))
      .finally(() => setLoadingTeam(false));
  };
  const handleTeamEdit = (m: TeamMember) => {
    setTeamForm(m);
    setTeamEditMode(true);
    setTeamModal(true);
  };
  const handleTeamDelete = async (id: number) => {
    const token = localStorage.getItem("authToken");
    await fetch(`https://veteritech.onrender.com/team/team/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    setTeam(team.filter((m) => m.id !== id));
  };

  if (isLoading || !user || user.role !== "admin") {
    return (
      <div className="flex items-center justify-center h-screen">
        <span className="text-lg text-gray-600">Loading...</span>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Toaster position="top-right" />
      <Sidebar />
      {/* Main Content */}
      <div className="flex-1 flex flex-col w-full">
        {/* Top Navbar */}
        <div className="bg-white shadow-md px-4 lg:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-lg lg:text-xl font-bold text-green-800 pl-12 lg:pl-0">Welcome Admin 👋</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.name || "Admin Name"}</span>
            <img
              src="https://i.pravatar.cc/300"
              alt="Admin Avatar"
              className="w-8 h-8 lg:w-10 lg:h-10 rounded-full border-2 border-green-600"
            />
          </div>
        </div>
        {/* Dashboard Cards */}
        <div className="p-4 lg:p-6 overflow-y-auto flex-1">
          {statsError && (
            <div className="mb-4 text-red-600 font-semibold">{statsError}</div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 lg:gap-6 mb-4 lg:mb-8">
            <div className="bg-white p-3 lg:p-6 rounded-lg lg:rounded-2xl shadow-md hover:shadow-lg transition">
              <h3 className="text-sm lg:text-lg font-semibold text-gray-700">Total Users</h3>
              <p className="text-lg lg:text-2xl font-bold text-green-700 mt-1 lg:mt-2">
                {loadingStats ? "..." : stats.users}
              </p>
            </div>
            <div className="bg-white p-3 lg:p-6 rounded-lg lg:rounded-2xl shadow-md hover:shadow-lg transition">
              <h3 className="text-sm lg:text-lg font-semibold text-gray-700">Total Products</h3>
              <p className="text-lg lg:text-2xl font-bold text-green-700 mt-1 lg:mt-2">
                {loadingStats ? "..." : stats.products}
              </p>
            </div>
            <div className="bg-white p-3 lg:p-6 rounded-lg lg:rounded-2xl shadow-md hover:shadow-lg transition">
              <h3 className="text-sm lg:text-lg font-semibold text-gray-700">Product Clicks</h3>
              <p className="text-lg lg:text-2xl font-bold text-green-700 mt-1 lg:mt-2">
                {loadingStats ? "..." : stats.productClicks}
              </p>
            </div>
          </div>

          {/* Testimonies and FAQs Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-6 mb-4 lg:mb-8">
            {/* Testimonies Card */}
            <div className="bg-white rounded-lg lg:rounded-2xl shadow-md p-3 lg:p-6">
              <div className="flex items-center justify-between mb-3 lg:mb-4">
                <h3 className="text-sm lg:text-lg font-bold text-green-800">Testimonies</h3>
                <button 
                  onClick={() => { 
                    setTestimonyForm({ id: null, name: "", content: "" }); 
                    setTestimonyEditMode(false); 
                    setTestimonyModal(true); 
                  }} 
                  className="bg-green-700 text-white p-1.5 lg:p-2 rounded-full hover:bg-green-600 transition"
                >
                  <Plus size={14} className="lg:w-4 lg:h-4" />
                </button>
              </div>
              {loadingTestimonies ? (
                <div className="text-gray-500 text-sm">Loading...</div>
              ) : (
                <div className="space-y-2 lg:space-y-3 max-h-48 lg:max-h-64 overflow-y-auto">
                  {testimonies.map((t) => (
                    <div key={t.id} className="border border-gray-200 p-2 lg:p-3 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800 text-sm lg:text-base">{t.name}</div>
                          <div className="text-gray-600 text-xs lg:text-sm mt-1">{t.content}</div>
                        </div>
                        <div className="flex gap-1 lg:gap-2 ml-2 lg:ml-3">
                          <button 
                            onClick={() => handleTestimonyEdit(t)} 
                            className="text-green-600 hover:text-green-700 p-1"
                          >
                            <Edit size={14} className="lg:w-4 lg:h-4" />
                          </button>
                          <button 
                            onClick={() => handleTestimonyDelete(t.id)} 
                            className="text-green-600 hover:text-green-700 p-1"
                          >
                            <Trash2 size={14} className="lg:w-4 lg:h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* FAQs Card */}
            <div className="bg-white rounded-lg lg:rounded-2xl shadow-md p-3 lg:p-6">
              <div className="flex items-center justify-between mb-3 lg:mb-4">
                <h3 className="text-sm lg:text-lg font-bold text-green-800">FAQs</h3>
                <button 
                  onClick={() => { 
                    setFaqForm({ id: null, question: "", answer: "" }); 
                    setFaqEditMode(false); 
                    setFaqModal(true); 
                  }} 
                  className="bg-green-700 text-white p-1.5 lg:p-2 rounded-full hover:bg-green-600 transition"
                >
                  <Plus size={14} className="lg:w-4 lg:h-4" />
                </button>
              </div>
              {loadingFaqs ? (
                <div className="text-gray-500 text-sm">Loading...</div>
              ) : (
                <div className="space-y-2 lg:space-y-3 max-h-48 lg:max-h-64 overflow-y-auto">
                  {faqs.map((f) => (
                    <div key={f.id} className="border border-gray-200 p-2 lg:p-3 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800 text-sm lg:text-base">{f.question}</div>
                          <div className="text-gray-600 text-xs lg:text-sm mt-1">{f.answer}</div>
                        </div>
                        <div className="flex gap-1 lg:gap-2 ml-2 lg:ml-3">
                          <button 
                            onClick={() => handleFaqEdit(f)} 
                            className="text-green-600 hover:text-green-700 p-1"
                          >
                            <Edit size={14} className="lg:w-4 lg:h-4" />
                          </button>
                          <button 
                            onClick={() => handleFaqDelete(f.id)} 
                            className="text-green-600 hover:text-green-700 p-1"
                          >
                            <Trash2 size={14} className="lg:w-4 lg:h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Team Card - Full Width */}
          <div className="bg-white rounded-lg lg:rounded-2xl shadow-md p-3 lg:p-6">
            <div className="flex items-center justify-between mb-3 lg:mb-4">
              <h3 className="text-sm lg:text-lg font-bold text-green-800">Team Members</h3>
              <button 
                onClick={() => { 
                  setTeamForm({ id: null, name: "", title: "", image: "" }); 
                  setTeamEditMode(false); 
                  setTeamModal(true); 
                }} 
                className="bg-green-700 text-white p-1.5 lg:p-2 rounded-full hover:bg-green-600 transition"
              >
                <Plus size={14} className="lg:w-4 lg:h-4" />
              </button>
            </div>
            {loadingTeam ? (
              <div className="text-gray-500 text-sm">Loading...</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                {team.map((m) => (
                  <div key={m.id} className="border border-gray-200 p-3 lg:p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 lg:gap-3">
                        <img src={m.image} alt={m.name} className="w-10 h-10 lg:w-12 lg:h-12 rounded-full object-cover border-2 border-green-200" />
                        <div>
                          <div className="font-semibold text-gray-800 text-sm lg:text-base">{m.name}</div>
                          <div className="text-gray-600 text-xs lg:text-sm">{m.title}</div>
                        </div>
                      </div>
                      <div className="flex gap-1 lg:gap-2">
                        <button 
                          onClick={() => handleTeamEdit(m)} 
                          className="text-green-600 hover:text-green-700 p-1"
                        >
                          <Edit size={14} className="lg:w-4 lg:h-4" />
                        </button>
                        <button 
                          onClick={() => handleTeamDelete(m.id)} 
                          className="text-green-600 hover:text-green-700 p-1"
                        >
                          <Trash2 size={14} className="lg:w-4 lg:h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Testimony Modal */}
          {testimonyModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center  p-4">
              <form onSubmit={handleTestimonySubmit} className="bg-white p-4 lg:p-6 rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
                <h4 className="font-bold mb-4 text-lg">{testimonyEditMode ? "Edit" : "Add"} Testimony</h4>
                <input 
                  required 
                  placeholder="Name" 
                  className="w-full mb-3 p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" 
                  value={testimonyForm.name} 
                  onChange={e => setTestimonyForm({ ...testimonyForm, name: e.target.value })} 
                />
                <textarea 
                  required 
                  placeholder="Content" 
                  className="w-full mb-4 p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" 
                  rows={3}
                  value={testimonyForm.content} 
                  onChange={e => setTestimonyForm({ ...testimonyForm, content: e.target.value })} 
                />
                <div className="flex justify-end gap-2">
                  <button 
                    type="button" 
                    onClick={() => { setTestimonyModal(false); setTestimonyEditMode(false); }} 
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="bg-green-700 text-white px-4 py-2 rounded hover:bg-green-600"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* FAQ Modal */}
          {faqModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
              <form onSubmit={handleFaqSubmit} className="bg-white p-4 lg:p-6 rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
                <h4 className="font-bold mb-4 text-lg">{faqEditMode ? "Edit" : "Add"} FAQ</h4>
                <input 
                  required 
                  placeholder="Question" 
                  className="w-full mb-3 p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" 
                  value={faqForm.question} 
                  onChange={e => setFaqForm({ ...faqForm, question: e.target.value })} 
                />
                <textarea 
                  required 
                  placeholder="Answer" 
                  className="w-full mb-4 p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" 
                  rows={3}
                  value={faqForm.answer} 
                  onChange={e => setFaqForm({ ...faqForm, answer: e.target.value })} 
                />
                <div className="flex justify-end gap-2">
                  <button 
                    type="button" 
                    onClick={() => { setFaqModal(false); setFaqEditMode(false); }} 
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="bg-green-700 text-white px-4 py-2 rounded hover:bg-green-600"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Team Modal */}
          {teamModal && (
            <div className="fixed inset-0  flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
              <form onSubmit={handleTeamSubmit} className="bg-white p-4 lg:p-6 rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
                <h4 className="font-bold mb-4 text-lg">{teamEditMode ? "Edit" : "Add"} Team Member</h4>
                <input 
                  required 
                  placeholder="Name" 
                  className="w-full mb-3 p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" 
                  value={teamForm.name} 
                  onChange={e => setTeamForm({ ...teamForm, name: e.target.value })} 
                />
                <input 
                  required 
                  placeholder="Title" 
                  className="w-full mb-3 p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" 
                  value={teamForm.title} 
                  onChange={e => setTeamForm({ ...teamForm, title: e.target.value })} 
                />
                <input 
                  required 
                  placeholder="Image URL" 
                  className="w-full mb-4 p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500" 
                  value={teamForm.image} 
                  onChange={e => setTeamForm({ ...teamForm, image: e.target.value })} 
                />
                <div className="flex justify-end gap-2">
                  <button 
                    type="button" 
                    onClick={() => { setTeamModal(false); setTeamEditMode(false); }} 
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="bg-green-700 text-white px-4 py-2 rounded hover:bg-green-600"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

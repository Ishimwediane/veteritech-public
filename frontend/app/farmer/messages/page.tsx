'use client';

import React, { useState, useEffect, useRef } from 'react';
import { FiSearch, FiAlertTriangle } from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';
import { getSocket, disconnectSocket } from '@/utils/socket';

interface User {
  id: number;
  name: string;
  email: string;
}

interface ChatSession {
  id: number;
  farmer: User;
  veterinarian: User;
  farmerUnreadCount: number;
  veterinarianUnreadCount: number;
}

interface ChatMessage {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  createdAt: string;
  sender?: User;
  receiver?: User;
}

interface Job {
  id: string;
  title: string;
  description: string;
  location: string;
  contact?: string;
  animal?: string;
}


interface Veterinarian {
  id: number;
  name: string;
}

const MessagesPage: React.FC = () => {
  const [conversations, setConversations] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [reportText, setReportText] = useState('');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportingUser, setReportingUser] = useState<User | null>(null);
  const toastIdRef = useRef<string | null>(null);


  const [livestockOptions, setLivestockOptions] = useState<{ id: string; animalType: string }[]>([]);

  // Assign Job modal state
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [creatingNewJob, setCreatingNewJob] = useState(false);
  const [newJobData, setNewJobData] = useState({
    title: '',
    description: '',
    location: '',
    contact: '',
    animal: '',
  });



  useEffect(() => {
    const authToken = localStorage.getItem('authToken');
    setToken(authToken);
    if (!authToken) return;

    fetch('https://veteritech.onrender.com/chat/sessions', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then(res => res.json())
      .then(data => {
        setConversations(data.sessions || []);
        setLoading(false);
      })
      .catch(() => {
        toast.error('Failed to load conversations');
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!activeChatId || !token) return;
    setLoadingMessages(true);
    fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        setMessages(data.messages || []);
        setLoadingMessages(false);
      })
      .catch(() => {
        toast.error('Failed to load messages');
        setLoadingMessages(false);
      });
  }, [activeChatId, token]);

useEffect(() => {
  if (creatingNewJob && token) {
    axios
      .get('https://veteritech.onrender.com/livestock/livestock', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setLivestockOptions(res.data.livestock || []);
      })
      .catch(() => {
        toast.error('Failed to load livestock options');
        setLivestockOptions([]);
      });
  }
}, [creatingNewJob, token]);




  useEffect(() => {
    if (!token || !activeChatId) return;

    const socket = getSocket(token);
    const currentSession = conversations.find(c => c.id === activeChatId);
    if (!currentSession) return;

    socket.emit('joinChat', {
      farmerId: currentSession.farmer.id,
      veterinarianId: currentSession.veterinarian.id,
    });

    const handleIncomingMessage = (msg: ChatMessage) => {
      setMessages(prev => [...prev, msg]);
    };

    socket.on('chatMessage', handleIncomingMessage);

    return () => {
      socket.off('chatMessage', handleIncomingMessage);
      disconnectSocket();
    };
  }, [token, activeChatId, conversations]);

  useEffect(() => {
    if (!token || !activeChatId) return;
    fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/markRead`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {
      // silently fail or handle
    });
  }, [token, activeChatId]);

  // Fetch my jobs whenever the Assign Job modal opens
  useEffect(() => {
    if (!isAssignModalOpen || !token) return;

    axios.get('https://veteritech.onrender.com/jobs/myjobs', {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then(res => {
      setMyJobs(res.data.jobs || []);
    })
    .catch(() => {
      toast.error('Failed to load your jobs');
      setMyJobs([]);
    });
  }, [isAssignModalOpen, token]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !activeChatId || !token) return;

    setMessages(prev => [
      ...prev,
      {
        id: Date.now(),
        senderId: -1,
        receiverId: -1,
        content: newMessage,
        createdAt: new Date().toISOString(),
      },
    ]);

    const socket = getSocket(token);
    socket.emit('chatMessage', { sessionId: activeChatId, content: newMessage });
    setNewMessage('');
  };

  const handleReportUser = async () => {
    if (!reportingUser || !token || !reportText.trim()) {
      toast.error('Missing required info for report.');
      return;
    }

    if (toastIdRef.current) return;

    const toastId = toast.loading('Submitting report...');
    toastIdRef.current = toastId;

    try {
      await axios.post(
        `https://veteritech.onrender.com/users/users/${reportingUser.id}/report`,
        {
          reportedUserId: reportingUser.id,
          reason: 'Violation',
          description: reportText.trim(),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success(`User ${reportingUser.name} has been reported. Thank you.`, { id: toastId });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to submit report.';
      toast.error(message, { id: toastId });
    } finally {
      toastIdRef.current = null;
      setIsReportModalOpen(false);
      setReportText('');
      setReportingUser(null);
    }
  };

  const handleAssignJob = async () => {
    if (!token || !activeChatId) return;

    const activeVet = conversations.find(c => c.id === activeChatId)?.veterinarian;
    if (!activeVet) {
      toast.error('No vet selected');
      return;
    }

    let jobIdToAssign = selectedJobId;

    if (creatingNewJob) {
      // Validate new job fields
      if (
        !newJobData.title.trim() ||
        !newJobData.description.trim() ||
        !newJobData.location.trim() ||
        !newJobData.contact.trim() ||
        !newJobData.animal.trim()
      ) {
        toast.error('Please fill in all job fields');
        return;
      }

      try {
        const createRes = await axios.post(
          'https://veteritech.onrender.com/jobs',
          newJobData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        jobIdToAssign = createRes.data.job.id;
        toast.success('New job created');
      } catch {
        toast.error('Failed to create job');
        return;
      }
    }

    if (!jobIdToAssign) {
      toast.error('Please select a job or create a new one');
      return;
    }

    try {
  await axios.post(
  `https://veteritech.onrender.com/jobs/jobs/${jobIdToAssign}/assign-vet?vetId=${activeVet.id}`,
  {},  // empty body
  { headers: { Authorization: `Bearer ${token}` } }
);

      toast.success('Job assigned successfully!');
      setIsAssignModalOpen(false);
      setCreatingNewJob(false);
      setSelectedJobId('');
      setNewJobData({
        title: '',
        description: '',
        location: '',
        contact: '',
        animal: '',
      });
    } catch {
      toast.error('Failed to assign job');
    }
  };

  const filteredConversations = conversations.filter((conv) => {
    const vetName = conv.veterinarian?.name?.toLowerCase() || '';
    const matchesSearch = vetName.includes(searchTerm.toLowerCase());
    const unread = conv.farmerUnreadCount > 0;
    const matchesFilter = filter === 'all' || (filter === 'unread' && unread);
    return matchesSearch && matchesFilter;
  });

  const activeVet = conversations.find((c) => c.id === activeChatId)?.veterinarian;

  return (
    <div className="flex justify-center bg-gray-50 min-h-screen py-6 px-4">
      <Toaster />
      <div className="flex h-[90vh] w-full max-w-7xl bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Left Panel */}
        <div className="w-1/3 border-r border-gray-200 flex flex-col">
          <div className="p-4">
            <div className="flex items-center mb-3 bg-gray-100 rounded-md px-3 py-2">
              <FiSearch className="text-gray-500 mr-2" size={18} />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent focus:outline-none"
              />
            </div>
            <div className="flex space-x-3 mt-2">
              {['all', 'unread'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f as 'all' | 'unread')}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                    filter === f
                      ? 'bg-green-950 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {f === 'all' ? 'All' : 'Unread'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <p className="text-center text-gray-400 mt-8">Loading...</p>
            ) : filteredConversations.length > 0 ? (
              filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setActiveChatId(conv.id)}
                  className={`flex items-center p-4 cursor-pointer transition-colors duration-200 ${
                    activeChatId === conv.id ? 'bg-green-100' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-green-950 text-white flex items-center justify-center mr-3 font-semibold select-none">
                    {conv.veterinarian?.name?.charAt(0) || '?'}
                  </div>
                  <div className="flex-1">
                    <h2 className="font-semibold text-green-950">{conv.veterinarian?.name}</h2>
                    <p className="text-gray-500 text-sm truncate">
                      {conv.farmerUnreadCount > 0 ? <b>New message</b> : 'No new messages'}
                    </p>
                  </div>
                  {conv.farmerUnreadCount > 0 && (
                    <span className="ml-2 bg-red-500 text-white rounded-full px-2 py-1 text-xs font-bold">
                      {conv.farmerUnreadCount}
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p className="text-center text-gray-400 mt-8">No conversations found.</p>
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex-1 flex flex-col">
          {activeChatId && activeVet ? (
            <>
<<<<<<< HEAD
              <div className="p-4 bg-white flex items-center justify-between border-b border-gray-200 shadow-sm">
                <h2 className="text-lg font-bold text-green-950">{`Chat with ${activeVet.name}`}</h2>
                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      setReportingUser(activeVet);
                      setIsReportModalOpen(true);
                    }}
                    title={`Report ${activeVet.name}`}
                    className="text-red-600 hover:text-red-800 transition flex items-center gap-1"
                  >
                    <FiAlertTriangle size={20} />
                    <span>Report Vet</span>
                  </button>
                  <button
                    onClick={() => setIsAssignModalOpen(true)}
                    className="text-blue-600 hover:text-blue-800 transition flex items-center gap-1"
                    title={`Assign Job to ${activeVet.name}`}
                  >
                    <span>Assign Job</span>
                  </button>
                </div>
              </div>
=======
             <div className="p-4 bg-white flex items-center justify-between border-b border-gray-200 shadow-sm">
  <h2 className="text-lg font-bold text-green-950">{`Chat with ${activeVet.name}`}</h2>
  <button
    onClick={() => {
      setReportingUser(activeVet);
      setIsReportModalOpen(true);
    }}
    title={`Report ${activeVet.name}`}
    className="text-red-600 hover:text-red-800 transition ml-auto flex items-center gap-1"
  >
    <FiAlertTriangle size={20} />
    <span>Report Vet</span>
  </button>
</div>
>>>>>>> dash

              <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
                {loadingMessages ? (
                  <p className="text-center text-gray-400">Loading messages...</p>
                ) : messages.length === 0 ? (
                  <p className="text-center text-gray-400">No messages yet.</p>
                ) : (
                  messages.map((msg, idx) => (
                    <div
                      key={msg.id || idx}
                      className={`mb-4 flex ${
                        msg.senderId === conversations.find(c => c.id === activeChatId)?.farmer.id
                          ? 'justify-end'
                          : 'justify-start'
                      }`}
                    >
                      <div
                        className={`px-4 py-2 rounded-xl shadow max-w-xs break-words ${
                          msg.senderId ===
                          conversations.find(c => c.id === activeChatId)?.farmer.id
                            ? 'bg-green-950 text-white'
                            : 'bg-gray-200 text-gray-800'
                        }`}
                      >
                        <p>{msg.content}</p>
                        <span className="block text-xs text-gray-300 mt-1 text-right">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="p-4 bg-white border-t border-gray-200 flex items-center gap-3"
              >
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-950"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="bg-green-950 text-white px-4 py-2 rounded hover:bg-green-800 disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-lg">
              Select a conversation to start chatting
            </div>
          )}
        </div>
      </div>

      {/* Report Modal */}
<<<<<<< HEAD
      {isReportModalOpen && reportingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full relative">
            <h3 className="text-lg font-semibold mb-4">Report {reportingUser.name}</h3>
=======
      {isReportModalOpen && activeVet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
          }}
        >
          <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-lg relative">
            <h2 className="text-lg font-bold text-green-950 mb-4">
              Report {activeVet.name}
            </h2>
            <p className="text-gray-600 mb-4">
          Please provide a brief description of why you are reporting this user.
        </p>
>>>>>>> dash
            <textarea
              rows={4}
              className="w-full border border-gray-300 rounded p-2 mb-4"
              placeholder="Describe the reason for reporting..."
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setIsReportModalOpen(false);
                  setReportText('');
                  setReportingUser(null);
                }}
                className="px-4 py-2 rounded border border-gray-300 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleReportUser}
                className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}

     {/* Assign Job Modal */}
{isAssignModalOpen && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 overflow-auto">
    <div className="bg-white rounded-2xl p-6 max-w-lg w-full relative max-h-[90vh] overflow-y-auto shadow-xl border border-gray-200">
      <h3 className="text-2xl font-bold mb-5 text-green-950">
        Assign Job to {activeVet?.name}
      </h3>

      {!creatingNewJob ? (
        <>
          <label className="block mb-2 font-medium text-gray-700">Select Existing Job</label>
          {myJobs.length === 0 ? (
            <p className="text-gray-500 mb-4">
              No jobs found. You can create a new one below.
            </p>
          ) : (
            <select
              className="w-full border border-gray-300 rounded-lg p-2 mb-4 focus:ring-2 focus:ring-green-950 focus:outline-none"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              <option value="">-- Select a job --</option>
              {myJobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} — {job.location}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => {
              setCreatingNewJob(true);
              setSelectedJobId('');
            }}
            className="mb-4 text-blue-600 hover:underline font-medium"
          >
            Or create a new job
          </button>
        </>
      ) : (
        <>
       <div className="space-y-5">
  {/* Job Title */}
  <div>
    <label className="block mb-2 text-sm font-semibold text-gray-800">Job Title</label>
    <input
      type="text"
      placeholder="Enter job title"
      className="w-full rounded-xl border border-gray-300 bg-white p-3 shadow-sm focus:border-green-950 focus:ring-2 focus:ring-green-950 focus:outline-none placeholder-gray-400"
      value={newJobData.title}
      onChange={(e) =>
        setNewJobData({ ...newJobData, title: e.target.value })
      }
    />
  </div>

  {/* Description */}
  <div>
    <label className="block mb-2 text-sm font-semibold text-gray-800">Description</label>
    <textarea
      placeholder="Briefly describe the job..."
      className="w-full rounded-xl border border-gray-300 bg-white p-3 shadow-sm focus:border-green-950 focus:ring-2 focus:ring-green-950 focus:outline-none placeholder-gray-400"
      rows={3}
      value={newJobData.description}
      onChange={(e) =>
        setNewJobData({ ...newJobData, description: e.target.value })
      }
    />
  </div>

  {/* Location & Animal Type */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div>
      <label className="block mb-2 text-sm font-semibold text-gray-800">Location</label>
      <input
        type="text"
        placeholder="Enter location"
        className="w-full rounded-xl border border-gray-300 bg-white p-3 shadow-sm focus:border-green-950 focus:ring-2 focus:ring-green-950 focus:outline-none placeholder-gray-400"
        value={newJobData.location}
        onChange={(e) =>
          setNewJobData({ ...newJobData, location: e.target.value })
        }
      />
    </div>

    <div>
      <label className="block mb-2 text-sm font-semibold text-gray-800">Animal Type</label>
      <select
        className="w-full rounded-xl border border-gray-300 bg-white p-3 shadow-sm focus:border-green-950 focus:ring-2 focus:ring-green-950 focus:outline-none"
        value={newJobData.animal}
        onChange={(e) =>
          setNewJobData({ ...newJobData, animal: e.target.value })
        }
      >
        <option value="">-- Select animal type --</option>
        {livestockOptions.map((animal) => (
          <option key={animal.id} value={animal.animalType}>
            {animal.animalType}
          </option>
        ))}
      </select>
    </div>
  </div>

  {/* Contact */}
  <div>
    <label className="block mb-2 text-sm font-semibold text-gray-800">Contact</label>
    <input
      type="text"
      placeholder="Enter contact details"
      className="w-full rounded-xl border border-gray-300 bg-white p-3 shadow-sm focus:border-green-950 focus:ring-2 focus:ring-green-950 focus:outline-none placeholder-gray-400"
      value={newJobData.contact}
      onChange={(e) =>
        setNewJobData({ ...newJobData, contact: e.target.value })
      }
    />
  </div>
</div>


          <button
            type="button"
            onClick={() => setCreatingNewJob(false)}
            className="text-gray-600 hover:underline mt-4 inline-block"
          >
            Back to select existing job
          </button>
        </>
      )}

      <div className="flex justify-end gap-3 mt-6">
        <button
          type="button"
          onClick={() => {
            setIsAssignModalOpen(false);
            setSelectedJobId('');
            setCreatingNewJob(false);
            setNewJobData({
              title: '',
              description: '',
              location: '',
              contact: '',
              animal: '',
            });
          }}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleAssignJob}
          className="px-4 py-2 bg-green-950 text-white rounded-lg hover:bg-green-800 disabled:opacity-50"
          disabled={
            (!creatingNewJob && !selectedJobId) ||
            (creatingNewJob &&
              (!newJobData.title.trim() ||
                !newJobData.description.trim() ||
                !newJobData.location.trim() ||
                !newJobData.contact.trim() ||
                !newJobData.animal.trim()))
          }
        >
          {creatingNewJob ? 'Create & Assign' : 'Assign'}
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default MessagesPage;

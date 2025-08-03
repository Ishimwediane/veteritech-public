'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { FiSearch, FiMessageCircle, FiAlertTriangle, FiMenu, FiX } from 'react-icons/fi';
import { getSocket } from '@/utils/socket';

// Interfaces (no changes needed here)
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
  sessionId: number;
  senderId: number;
  receiverId: number;
  content: string;
  createdAt: string;
  sender?: User;
  receiver?: User;
}

// ConfirmationModal (no changes needed here)
const ConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (description: string) => void;
  userName: string;
}> = ({ isOpen, onClose, onConfirm, userName }) => {
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!description.trim()) {
      toast.error("Please provide a description for the report.");
      return;
    }
    onConfirm(description);
    setDescription('');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <div className="flex items-center mb-4">
          <FiAlertTriangle className="text-red-500 mr-3" size={24} />
          <h2 className="text-xl font-bold text-gray-800">Report {userName}</h2>
        </div>
        <p className="text-gray-600 mb-4">Please provide a brief description of why you are reporting this user.</p>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={`e.g., "Describe the issue..."`}
          className="w-full h-24 p-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500 transition"
        />
        <div className="flex justify-end gap-4 mt-6">
          <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 font-medium">Cancel</button>
          <button onClick={handleConfirm} className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium">Submit Report</button>
        </div>
      </div>
    </div>
  );
};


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
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportingUser, setReportingUser] = useState<User | null>(null);

  // --- NEW --- State for mobile sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // --- NEW --- Effect to handle body scroll lock
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [sidebarOpen]);

  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    setToken(storedToken);
    if (storedToken) {
      fetch('https://veteritech.onrender.com/chat/sessions', {
        headers: { Authorization: `Bearer ${storedToken}` },
      })
        .then((res) => res.json())
        .then((data) => setConversations(data.sessions || []))
        .catch((err) => console.error("Failed to fetch sessions:", err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token || !activeChatId) return;

    setLoadingMessages(true);
    fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Error loading messages");
        return res.json();
      })
      .then((data) => setMessages(data.messages || []))
      .catch((err) => console.error("Failed to fetch messages:", err))
      .finally(() => {
        setLoadingMessages(false);
        // Mark as read after messages are loaded
        fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/markRead`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
        });
      });

    const socket = getSocket(token);
    socket.on('chatMessage', (msg: ChatMessage) => {
      if (msg.sessionId === activeChatId) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => {
      socket.off('chatMessage');
    };
  }, [token, activeChatId]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !activeChatId || !token) return;
    const socket = getSocket(token);
    socket.emit('chatMessage', { sessionId: activeChatId, content: newMessage });
    // Optimistic UI update
    setMessages((prev) => [...prev, {
      id: Date.now(),
      sessionId: activeChatId,
      senderId: 0, // Placeholder, will be determined by backend
      receiverId: 0, // Placeholder
      content: newMessage,
      createdAt: new Date().toISOString()
    }]);
    setNewMessage('');
  };

  const handleReportUser = async (description: string) => {
    if (!reportingUser || !token) return;
    const toastId = toast.loading('Submitting report...');
    try {
      await axios.post(
        'https://veteritech.onrender.com/users/users/report',
        { reportedUserId: reportingUser.id, reason: 'Inappropriate behavior in chat', description },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`User ${reportingUser.name} reported.`, { id: toastId });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Report failed.', { id: toastId });
    } finally {
      setIsReportModalOpen(false);
      setReportingUser(null);
    }
  };

  const filteredConversations = conversations.filter((conv) => {
    const matchesSearch = conv.farmer?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || (filter === 'unread' && conv.veterinarianUnreadCount > 0);
    return matchesSearch && matchesFilter;
  });

  const activeConversation = conversations.find((c) => c.id === activeChatId);
  const veterinarianId = activeConversation?.veterinarian?.id;

  // --- NEW --- Reusable component for the conversation list UI
  const ConversationList = ({ onSelectConversation }: { onSelectConversation: (id: number) => void }) => (
    <>
      <div className="p-4 border-b border-gray-200">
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
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-full text-sm font-medium transition ${filter === 'all' ? 'bg-green-950 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >All</button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1 rounded-full text-sm font-medium transition ${filter === 'unread' ? 'bg-green-950 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >Unread</button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {loading ? <p className="text-center text-gray-400 mt-8">Loading...</p> :
          filteredConversations.length > 0 ? filteredConversations.map((conv) => (
            <div key={conv.id} onClick={() => onSelectConversation(conv.id)} className={`flex items-center p-4 cursor-pointer border-l-4 ${activeChatId === conv.id ? 'bg-green-50 border-green-600' : 'border-transparent hover:bg-gray-50'}`}>
              <div className="w-10 h-10 rounded-full bg-green-950 text-white flex items-center justify-center mr-3 font-semibold">
                {conv.farmer?.name?.charAt(0).toUpperCase() || '?'}
              </div>
              <div className="flex-1">
                <h2 className="font-semibold text-green-950">{conv.farmer?.name}</h2>
                <p className="text-gray-500 text-sm truncate">
                  {conv.veterinarianUnreadCount > 0 ? <b className="text-green-700">New message</b> : 'No new messages'}
                </p>
              </div>
              {conv.veterinarianUnreadCount > 0 && <span className="ml-2 bg-red-500 text-white rounded-full px-2 py-1 text-xs font-bold">{conv.veterinarianUnreadCount}</span>}
            </div>
          )) : <p className="text-center text-gray-400 mt-8">No conversations found.</p>
        }
      </div>
    </>
  );

  return (
    <>
      <Toaster position="top-right" />
      <ConfirmationModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onConfirm={handleReportUser}
        userName={reportingUser?.name || 'this user'}
      />
      <div className="bg-gray-50 min-h-screen">
        {/* --- NEW --- Mobile header with hamburger menu */}
        <div className="md:hidden p-4 flex justify-between items-center bg-white border-b border-gray-200">
          <h2 className="text-xl font-bold text-green-950">Messages</h2>
          <button onClick={() => setSidebarOpen(true)} className="text-green-950">
            <FiMenu size={26} />
          </button>
        </div>

        <div className="flex h-[calc(100vh-65px)] md:h-[95vh] max-w-7xl mx-auto bg-white md:rounded-lg md:shadow-lg overflow-hidden md:mt-4">
          {/* --- NEW --- Desktop Sidebar - hidden on mobile */}
          <div className="hidden md:w-1/3 md:flex md:flex-col border-r border-gray-200">
            <ConversationList onSelectConversation={(id) => setActiveChatId(id)} />
          </div>

          {/* --- Main Chat Window --- */}
          <div className="flex-1 flex flex-col bg-gray-50">
            {activeChatId ? (
              <>
                <div className="p-4 bg-white flex items-center justify-between border-b border-gray-200 shadow-sm">
                  <h2 className="text-lg font-bold text-green-950">Chat with {activeConversation?.farmer?.name}</h2>
                  {activeConversation?.farmer && (
                    <button
                      onClick={() => {
                        setReportingUser(activeConversation.farmer);
                        setIsReportModalOpen(true);
                      }}
                      className="flex items-center gap-2 text-sm text-red-600 hover:text-red-800 font-medium px-3 py-1 rounded-md hover:bg-red-50 transition-colors"
                    >
                      <FiAlertTriangle />Report
                    </button>
                  )}
                </div>
                <div className="flex-1 p-6 overflow-y-auto">
                  {loadingMessages ? <p className="text-center text-gray-400">Loading messages...</p> :
                    messages.length === 0 ? <p className="text-center text-gray-400">No messages yet.</p> : messages.map((msg, idx) => (
                      <div key={msg.id || idx} className={`mb-4 flex ${msg.senderId === veterinarianId ? 'justify-end' : 'justify-start'}`}>
                        <div className={`px-4 py-2 rounded-xl shadow-sm max-w-[80%] break-words ${msg.senderId === veterinarianId ? 'bg-green-950 text-white' : 'bg-white text-gray-800 border'}`}>
                          <p>{msg.content}</p>
                          <span className="block text-xs opacity-75 mt-1 text-right">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
                <div className="p-4 bg-white flex gap-2 border-t border-gray-200">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(); }}
                  />
                  <button onClick={handleSendMessage} className="bg-green-950 text-white px-6 py-2 rounded-full hover:bg-green-800 transition-colors duration-200">Send</button>
                </div>
              </>
            ) : (
              <div className="hidden md:flex flex-col items-center justify-center flex-1 p-6 text-center">
                <FiMessageCircle className="text-gray-300 mb-4" size={80} />
                <h2 className="text-gray-600 text-lg">Select a conversation to start chatting</h2>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- NEW --- Mobile Sliding Drawer for Conversations */}
      <div className={`fixed inset-0 z-40 transition-opacity duration-300 md:hidden ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          {/* Overlay */}
          <div onClick={() => setSidebarOpen(false)} className="absolute inset-0 bg-black/50" aria-hidden="true"></div>
          
          {/* Sliding Panel */}
          <div className={`fixed top-0 left-0 h-full w-4/5 max-w-sm bg-white shadow-xl flex flex-col transition-transform duration-300 ease-in-out z-50 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-green-950">Conversations</h2>
                <button onClick={() => setSidebarOpen(false)} className="text-gray-500 hover:text-green-800">
                    <FiX size={24} />
                </button>
            </div>
            <ConversationList 
              onSelectConversation={(id) => {
                setActiveChatId(id);
                setSidebarOpen(false); // Close sidebar on selection
              }} 
            />
          </div>
      </div>
    </>
  );
};

export default MessagesPage;
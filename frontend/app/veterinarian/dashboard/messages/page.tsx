'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { FiSearch, FiMessageCircle, FiAlertTriangle } from 'react-icons/fi';
import { getSocket } from '@/utils/socket';

interface User {
  _id: string;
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
        <p className="text-gray-600 mb-4">
          Please provide a brief description of why you are reporting this user. This will be reviewed by an administrator.
        </p>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={`e.g., "The job offer seems fake, user asked for payment upfront."`}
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

  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    setToken(storedToken);
    if (storedToken) {
      setLoading(true);
      fetch('https://veteritech.onrender.com/chat/sessions', {
        headers: { Authorization: `Bearer ${storedToken}` },
      }).then(res => res.json()).then(data => { setConversations(data.sessions || []); }).catch(err => console.error("Failed to fetch sessions:", err)).finally(() => setLoading(false));
    } else { setLoading(false); }
  }, []);

  useEffect(() => {
    if (!token || !activeChatId) return;
    fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/markRead`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    setLoadingMessages(true);
    fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/messages`, { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()).then(data => { setMessages(data.messages || []); }).catch(err => console.error("Failed to fetch messages:", err)).finally(() => setLoadingMessages(false));
    const socket = getSocket(token);
    socket.on('chatMessage', (msg: ChatMessage) => {
      const currentConv = conversations.find((c) => c.id === activeChatId);
      if (currentConv && msg.senderId === parseInt(currentConv.farmer._id)) {
        setMessages(prev => [...prev, msg]);
      }
    });
    const currentConv = conversations.find((c) => c.id === activeChatId);
    if(currentConv) {
        socket.emit('joinChat', { farmerId: currentConv.farmer._id, veterinarianId: currentConv.veterinarian._id });
    }
    return () => { socket.off('chatMessage'); };
  }, [token, activeChatId, conversations]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !activeChatId || !token) return;
    const activeConv = conversations.find((c) => c.id === activeChatId);
    if (!activeConv) return;
    setMessages(prev => [...prev, { id: Date.now(), senderId: parseInt(activeConv.veterinarian._id), receiverId: parseInt(activeConv.farmer._id), content: newMessage, createdAt: new Date().toISOString() }]);
    const socket = getSocket(token);
    socket.emit('chatMessage', { sessionId: activeChatId, content: newMessage });
    setNewMessage('');
  };

  const handleReportUser = async (description: string) => {
    if (!reportingUser || !token) {
      toast.error('Could not identify the user to report.');
      return;
    }

    const toastId = toast.loading('Submitting report...');
    
    const reportPayload = {
      reportedUserId: reportingUser._id,
      reason: ' ',
      description: description,
    };

    try {
      await axios.post(
        `https://veteritech.onrender.com/users/users/report`, 
        reportPayload, 
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success(`User ${reportingUser.name} has been reported. Thank you.`, { id: toastId });
    } catch (error) {
      console.error('Error reporting user:', error);
      const errorMessage = (error as any).response?.data?.message || 'Failed to submit report. Please try again.';
      toast.error(errorMessage, { id: toastId });
    } finally {
      setIsReportModalOpen(false);
      setReportingUser(null);
    }
  };

  const openReportModal = (farmer: User) => {
    setReportingUser(farmer);
    setIsReportModalOpen(true);
  };

  const filteredConversations = conversations.filter((conv) => {
    const farmerName = conv.farmer?.name?.toLowerCase() || '';
    const matchesSearch = farmerName.includes(searchTerm.toLowerCase());
    const isUnread = conv.veterinarianUnreadCount > 0;
    const matchesFilter = filter === 'all' || (filter === 'unread' && isUnread);
    return matchesSearch && matchesFilter;
  });

  const activeConversation = conversations.find((c) => c.id === activeChatId);
  const veterinarianId = activeConversation?.veterinarian?._id ? parseInt(activeConversation.veterinarian._id) : undefined;

  return (
    <>
      <Toaster position="top-right" />
      <ConfirmationModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onConfirm={handleReportUser}
        userName={reportingUser?.name || 'this user'}
      />
      <div className="flex justify-center bg-gray-50 min-h-screen py-6 px-4">
        <div className="flex h-[90vh] w-full max-w-7xl bg-white rounded-lg shadow-lg overflow-hidden">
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
               filteredConversations.length > 0 ? (
                filteredConversations.map((conv) => (
                  <div key={conv.id} onClick={() => setActiveChatId(conv.id)} className={`flex items-center p-4 cursor-pointer transition-colors duration-200 ${activeChatId === conv.id ? 'bg-green-100' : 'hover:bg-gray-50'}`}>
                    <div className="w-10 h-10 rounded-full bg-green-950 text-white flex items-center justify-center mr-3 font-semibold select-none">
                      {conv.farmer?.name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div className="flex-1">
                      <h2 className="font-semibold text-green-950">{conv.farmer?.name}</h2>
                      <p className="text-gray-500 text-sm truncate">
                        {conv.veterinarianUnreadCount > 0 ? <b>New message</b> : 'No new messages'}
                      </p>
                    </div>
                    {conv.veterinarianUnreadCount > 0 && (<span className="ml-2 bg-red-500 text-white rounded-full px-2 py-1 text-xs font-bold">{conv.veterinarianUnreadCount}</span>)}
                  </div>
                ))
              ) : <p className="text-center text-gray-400 mt-8">No conversations found.</p>
              }
            </div>
          </div>
          <div className="flex-1 flex flex-col">
            {activeChatId ? (
              <>
                <div className="p-4 bg-white flex items-center justify-between border-b border-gray-200 shadow-sm">
                  <h2 className="text-lg font-bold text-green-950">Chat with {activeConversation?.farmer?.name}</h2>
                  {activeConversation?.farmer && (
                    <button onClick={() => openReportModal(activeConversation.farmer)} className="flex items-center gap-2 text-sm text-red-600 hover:text-red-800 font-medium px-3 py-1 rounded-md hover:bg-red-50 transition-colors" title={`Report ${activeConversation.farmer.name}`}>
                      <FiAlertTriangle />Report User
                    </button>
                  )}
                </div>
                <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
                  {loadingMessages ? <p className="text-center text-gray-400">Loading messages...</p> : 
                   messages.length === 0 ? <p className="text-center text-gray-400">No messages yet. Start the conversation!</p> : (
                    messages.map((msg, idx) => (
                      <div key={msg.id || idx} className={`mb-4 flex ${msg.senderId === veterinarianId ? 'justify-end' : 'justify-start'}`}>
                        <div className={`px-4 py-2 rounded-xl shadow max-w-xs break-words ${msg.senderId === veterinarianId ? 'bg-green-950 text-white' : 'bg-gray-200 text-gray-800'}`}>
                          <p>{msg.content}</p>
                          <span className="block text-xs opacity-75 mt-1 text-right">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-4 bg-white flex gap-2 border-t border-gray-200 shadow-sm">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring focus:ring-green-300"
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(); }}
                  />
                  <button onClick={handleSendMessage} className="bg-green-950 text-white px-6 py-2 rounded-full hover:bg-green-900 transition-colors duration-200">Send</button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 bg-gray-50 p-6 text-center">
                <FiMessageCircle className="text-green-950 mb-4" size={80} />
                <h2 className="text-gray-600 text-lg mb-6">Select a conversation to start chatting</h2>
                <Link href="/veterinarian/dashboard/find-work" className="inline-block bg-green-950 text-white px-6 py-2 rounded-full hover:bg-green-900 transition">Search Jobs</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default MessagesPage;
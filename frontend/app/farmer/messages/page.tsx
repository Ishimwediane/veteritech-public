'use client';

import React, { useState, useEffect, useRef } from 'react';
import { FiSearch, FiMessageCircle, FiAlertTriangle } from 'react-icons/fi';
import Link from 'next/link';
import { io, Socket } from 'socket.io-client';
import { getSocket, disconnectSocket } from '@/utils/socket';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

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
      });
  }, [activeChatId, token]);





  useEffect(() => {
  if (!token || !activeChatId) return;

  const socket = getSocket(token);
  const currentSession = conversations.find((c) => c.id === activeChatId);
  if (!currentSession) return;

  const roomPayload = {
    farmerId: currentSession.farmer.id,
    veterinarianId: currentSession.veterinarian.id,
  };

  socket.emit('joinChat', roomPayload);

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
    const socket = getSocket(token);

    socket.on('chatMessage', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    socket.emit('joinChat', {
      farmerId: conversations.find((c) => c.id === activeChatId)?.farmer.id,
      veterinarianId: conversations.find((c) => c.id === activeChatId)?.veterinarian.id,
    });

    return () => {
      socket.off('chatMessage');
      disconnectSocket();
    };
  }, [token, activeChatId, conversations]);

  useEffect(() => {
    if (!token || !activeChatId) return;
    fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/markRead`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  }, [token, activeChatId]);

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



  const toastIdRef = useRef<string | null>(null); // <-- Add this at the top of your component

const handleReportUser = async () => {
  if (!reportingUser || !token || !reportText.trim()) {
    toast.error('Missing required info for report.');
    return;
  }

  // ✅ Prevent duplicate submission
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
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    toast.success(`User ${reportingUser.name} has been reported. Thank you.`, {
      id: toastId,
    });
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to submit report.';
    toast.error(message, { id: toastId });
  } finally {
    toastIdRef.current = null; // reset after complete
    setIsReportModalOpen(false);
    setReportText('');
    setReportingUser(null);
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
                  onClick={() => setFilter(f as any)}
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
              <div className="p-4 bg-white flex items-center justify-between border-b border-gray-200 shadow-sm">
                <h2 className="text-lg font-bold text-green-950">{`Chat with ${activeVet.name}`}</h2>
                <button
                  onClick={() => {
                    setReportingUser(activeVet);
                    setIsReportModalOpen(true);
                  }}
                  title={`Report ${activeVet.name}`}
                  className="text-red-600 hover:text-red-800 transition ml-auto"
                >
                  <FiAlertTriangle size={24} />
                </button>
              </div>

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
                        msg.senderId === conversations.find((c) => c.id === activeChatId)?.farmer.id
                          ? 'justify-end'
                          : 'justify-start'
                      }`}
                    >
                      <div
                        className={`px-4 py-2 rounded-xl shadow max-w-xs break-words ${
                          msg.senderId ===
                          conversations.find((c) => c.id === activeChatId)?.farmer.id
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

              <div className="p-4 bg-white flex gap-2 border-t border-gray-200 shadow-sm">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring focus:ring-green-300"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendMessage();
                  }}
                />
                <button
                  onClick={handleSendMessage}
                  className="bg-green-950 text-white px-6 py-2 rounded-full hover:bg-green-900 transition-colors duration-200"
                >
                  Send
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 bg-gray-50 p-6 text-center">
              <FiMessageCircle className="text-green-950 mb-4" size={80} />
              <h2 className="text-gray-600 text-lg mb-6">No conversation selected</h2>
              <Link
                href="/veterinarian/find-work"
                className="inline-block bg-green-950 text-white px-6 py-2 rounded-full hover:bg-green-900 transition"
              >
                Search Jobs
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Report Modal */}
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
            <textarea
              rows={4}
              className="w-full border border-gray-300 rounded-lg p-3 mb-4 focus:outline-none focus:ring focus:ring-green-300"
              placeholder="Describe the issue..."
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setIsReportModalOpen(false);
                  setReportText('');
                }}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-700"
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
    </div>
  );
};

export default MessagesPage;

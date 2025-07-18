'use client';

import React, { useState, useEffect, useRef } from 'react';
import { FiSearch, FiMessageCircle } from 'react-icons/fi';
import Link from 'next/link';
import { io, Socket } from 'socket.io-client';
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
  // ...other fields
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
  const socketRef = useRef<Socket | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Fetch chat sessions
  useEffect(() => {
    setToken(localStorage.getItem('authToken'));
    setLoading(true);
    fetch('https://veteritech.onrender.com/chat/sessions', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        setConversations(data.sessions || []);
        setLoading(false);
      });
  }, [token]);

  // Fetch messages for active chat
  useEffect(() => {
    if (!activeChatId) return;
    const token = localStorage.getItem('authToken');
    setLoadingMessages(true);
    fetch(`https://veteritech.onrender.com/chat/sessions/${activeChatId}/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        setMessages(data.messages || []);
        setLoadingMessages(false);
      });
  }, [activeChatId]);

  // Socket connection and message receiving
  useEffect(() => {
    if (!token || !activeChatId) return;
    const socket = getSocket(token);
    socket.on('chatMessage', (msg) => {
      setMessages(prev => [...prev, msg]);
    });
    // Join the chat room
    socket.emit('joinChat', {
      farmerId: conversations.find((c) => c.id === activeChatId)?.farmer.id,
      veterinarianId: conversations.find((c) => c.id === activeChatId)?.veterinarian.id,
    });
    return () => {
      socket.off('chatMessage');
      disconnectSocket();
    };
  }, [token, activeChatId, conversations]);

  // Mark messages as read when chat is opened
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

  const filteredConversations = conversations.filter((conv) => {
    const vetName = conv.veterinarian?.name?.toLowerCase() || '';
    const matchesSearch = vetName.includes(searchTerm.toLowerCase());
    const unread = conv.farmerUnreadCount > 0;
    const matchesFilter = filter === 'all' || (filter === 'unread' && unread);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="flex justify-center bg-gray-50 min-h-screen py-6 px-4">
      <div className="flex h-[90vh] w-full max-w-7xl bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Left Panel - Conversations */}
        <div className="w-1/3 border-r border-gray-200 flex flex-col">
          {/* Search and Filters */}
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
                className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                  filter === 'all'
                    ? 'bg-green-950 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('unread')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                  filter === 'unread'
                    ? 'bg-green-950 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Unread
              </button>
            </div>
          </div>

          {/* Conversation List */}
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
                  {/* Optionally show unread count */}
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

        {/* Right Panel - Active Chat */}
        <div className="flex-1 flex flex-col">
          {activeChatId ? (
            <>
              {/* Chat Header */}
              <div className="p-4 bg-white flex items-center justify-between border-b border-gray-200 shadow-sm">
                <h2 className="text-lg font-bold text-green-950">
                  Chat with {conversations.find((c) => c.id === activeChatId)?.veterinarian?.name}
                </h2>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
                {loadingMessages ? (
                  <p className="text-center text-gray-400">Loading messages...</p>
                ) : messages.length === 0 ? (
                  <p className="text-center text-gray-400">No messages yet.</p>
                ) : (
                  messages.map((msg, idx) => (
                    <div
                      key={msg.id || idx}
                      className={`mb-4 flex ${msg.senderId === conversations.find((c) => c.id === activeChatId)?.farmer.id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`px-4 py-2 rounded-xl shadow max-w-xs break-words ${
                          msg.senderId === conversations.find((c) => c.id === activeChatId)?.farmer.id
                            ? 'bg-green-950 text-white'
                            : 'bg-gray-200 text-gray-800'
                        }`}
                      >
                        <p>{msg.content}</p>
                        <span className="block text-xs text-gray-300 mt-1 text-right">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Message Input */}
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
    </div>
  );
};

export default MessagesPage;

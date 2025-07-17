'use client';

import React, { useState } from 'react';
import { FiSearch, FiMessageCircle } from 'react-icons/fi';
import Link from 'next/link';

const dummyConversations = [
  { id: 1, name: 'Yvette Uwase', lastMessage: 'Thanks doctor!', time: '9:30 AM', unread: false },
  { id: 2, name: 'Jean Claude', lastMessage: 'Can you come today?', time: '10:15 AM', unread: true },
  { id: 3, name: 'Aline Ingabire', lastMessage: 'Appreciate your help!', time: 'Yesterday', unread: false },
];

type Message = {
  sender: 'vet' | 'farmer';
  text: string;
  time: string;
};

const MessagesPage: React.FC = () => {
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [allMessages, setAllMessages] = useState<Record<number, Message[]>>({
    1: [
      { sender: 'farmer', text: 'Hello doctor, I need help.', time: '9:30 AM' },
      { sender: 'vet', text: 'Sure! What seems to be the problem?', time: '9:31 AM' },
    ],
    2: [
      { sender: 'farmer', text: 'Can you come today?', time: '10:15 AM' },
      { sender: 'vet', text: 'Yes, I’m available after 3 PM.', time: '10:16 AM' },
    ],
    3: [
      { sender: 'farmer', text: 'Appreciate your help!', time: 'Yesterday' },
      { sender: 'vet', text: 'Anytime! Happy to help.', time: 'Yesterday' },
    ],
  });
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const activeMessages = activeChatId ? allMessages[activeChatId] || [] : [];

  const handleSendMessage = () => {
    if (!newMessage.trim() || !activeChatId) return;

    const updatedMessages = { ...allMessages };
    if (!updatedMessages[activeChatId]) updatedMessages[activeChatId] = [];

    updatedMessages[activeChatId].push({
      sender: 'vet',
      text: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    setAllMessages(updatedMessages);
    setNewMessage('');
  };

  const filteredConversations = dummyConversations.filter((conv) => {
    const matchesSearch = conv.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || (filter === 'unread' && conv.unread);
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
            {filteredConversations.length > 0 ? (
              filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setActiveChatId(conv.id)}
                  className={`flex items-center p-4 cursor-pointer transition-colors duration-200 ${
                    activeChatId === conv.id ? 'bg-green-100' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-green-950 text-white flex items-center justify-center mr-3 font-semibold select-none">
                    {conv.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h2 className="font-semibold text-green-950">{conv.name}</h2>
                    <p className="text-gray-500 text-sm truncate">{conv.lastMessage}</p>
                  </div>
                  <span className="text-xs text-gray-400">{conv.time}</span>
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
                  Chat with {dummyConversations.find((c) => c.id === activeChatId)?.name}
                </h2>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
                {activeMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`mb-4 flex ${msg.sender === 'vet' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`px-4 py-2 rounded-xl shadow max-w-xs break-words ${
                        msg.sender === 'vet'
                          ? 'bg-green-950 text-white'
                          : 'bg-gray-200 text-gray-800'
                      }`}
                    >
                      <p>{msg.text}</p>
                      <span className="block text-xs text-gray-300 mt-1 text-right">{msg.time}</span>
                    </div>
                  </div>
                ))}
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

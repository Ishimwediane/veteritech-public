'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';

const ChatPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [messages, setMessages] = useState([
    { sender: 'farmer', text: 'Hi doctor!', time: '10:00 AM' },
    { sender: 'vet', text: 'Hello! How can I help?', time: '10:01 AM' },
  ]);
  const [newMessage, setNewMessage] = useState('');

  const handleSend = () => {
    if (!newMessage.trim()) return;

    setMessages([
      ...messages,
      { sender: 'vet', text: newMessage, time: new Date().toLocaleTimeString() },
    ]);
    setNewMessage('');
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Chat with Farmer #{id}</h1>
      <div className="border rounded-lg p-4 mb-4 h-64 overflow-y-auto bg-gray-50">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`mb-2 ${msg.sender === 'vet' ? 'text-right' : 'text-left'}`}
          >
            <div
              className={`inline-block px-3 py-2 rounded-lg ${
                msg.sender === 'vet' ? 'bg-green-200' : 'bg-gray-200'
              }`}
            >
              {msg.text}
            </div>
            <div className="text-xs text-gray-500">{msg.time}</div>
          </div>
        ))}
      </div>
      <div className="flex">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 border rounded-l px-3 py-2 focus:outline-none focus:ring focus:ring-green-300"
        />
        <button
          onClick={handleSend}
          className="bg-green-700 text-white px-4 py-2 rounded-r hover:bg-green-800"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatPage;

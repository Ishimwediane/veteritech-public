'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '@/app/context/AuthContext';

const ChatPage: React.FC = () => {
  const { id } = useParams<{ id: string }>(); // veterinarianId from URL
  const { user } = useAuth();
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!user || !id) return;

    const token = localStorage.getItem('authToken');
    const veterinarianId = parseInt(id);

    socketRef.current = io('https://veteritech.onrender.com', {
      auth: { token },
    });

    // Join or create a chat session
    socketRef.current.emit(
      'joinChat',
      { farmerId: user._id, veterinarianId },
      (response: any) => {
        setSessionId(response.sessionId);

        // Load messages for this session
        fetch(`https://veteritech.onrender.com/chat/sessions/${response.sessionId}/messages`, {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((res) => res.json())
          .then((data) => setMessages(data.messages || []));
      }
    );

    socketRef.current.on('chatMessage', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [id, user]);

  const handleSend = () => {
    if (!newMessage.trim() || !sessionId) return;
    socketRef.current?.emit('chatMessage', { sessionId, content: newMessage });
    setNewMessage('');
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Chat with Veterinarian #{id}</h1>

      <div className="border rounded-lg p-4 mb-4 h-72 overflow-y-auto bg-gray-50">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`mb-2 ${msg.senderId === user?._id ? 'text-right' : 'text-left'}`}
          >
            <div
              className={`inline-block px-3 py-2 rounded-lg ${
                msg.senderId === user?._id ? 'bg-green-200' : 'bg-gray-200'
              }`}
            >
              {msg.content}
            </div>
            <div className="text-xs text-gray-500">
              {new Date(msg.createdAt).toLocaleTimeString()}
            </div>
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

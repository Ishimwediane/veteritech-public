'use client';
import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useRouter } from 'next/navigation';

interface Farmer {
  _id: string;
  name: string;
}

interface Veterinarian {
  _id: string;
  name: string;
}

interface ChatModalProps {
  farmer: Farmer;
  veterinarian: Veterinarian;
  onClose: () => void;
}

let socket: Socket | null = null;

export default function ChatModal({ farmer, veterinarian, onClose }: ChatModalProps) {
  const [message, setMessage] = useState(`Hello ${farmer.name},\nI'm interested in your job post!`);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    socket = io('https://veteritech.onrender.com', {
      auth: { token }
    });

    // Join chat room
    socket.emit('joinChat', { farmerId: farmer._id, veterinarianId: veterinarian._id }, (response: { sessionId: string }) => {
      console.log('joinChat response:', response);
      setSessionId(response.sessionId);
      setLoading(false);
    });

    return () => {
      socket?.disconnect();
    };
  }, [farmer, veterinarian]);

  const handleSend = () => {
    console.log('handleSend', { socket, sessionId, message });
    if (socket && sessionId) {
      socket.emit('chatMessage', { sessionId, content: message });
      setMessage('');
      onClose();
      router.push('/veterinarian/dashboard/messages');
    } else {
      console.error('Socket or sessionId missing', { socket, sessionId });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">&times;</button>
        <h2 className="text-2xl font-bold mb-4">Chat with {farmer.name}</h2>
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          className="w-full h-32 border rounded-md p-2 mb-4"
          disabled={loading}
        />
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100">Cancel</button>
          <button
            onClick={handleSend}
            className="px-6 py-2 bg-green-700 text-white rounded-md font-semibold hover:bg-green-800"
            disabled={!sessionId || loading}
          >
            {loading ? 'Connecting...' : 'Send Message'}
          </button>
        </div>
      </div>
    </div>
  );
} 
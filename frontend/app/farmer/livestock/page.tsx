'use client';

import { useState, useEffect, FormEvent } from 'react';
import axios from 'axios';
import {
  Pencil,
  Trash2,
  Loader2,
  PlusCircle,
  CheckCircle,
  AlertCircle,
  X,
} from 'lucide-react';

interface Livestock {
  id: number;
  animalType: string;
  quantity: number;
  description: string;
  createdAt: string;
}

export default function LivestockPage() {
  const [livestockList, setLivestockList] = useState<Livestock[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    animalType: '',
    quantity: '',
    description: '',
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const BASE_URL = 'https://veteritech.onrender.com/livestock';

  useEffect(() => {
    fetchLivestock();
  }, []);

  const showMessage = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const fetchLivestock = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/livestock`);
      setLivestockList(res.data.livestock || []);
    } catch (err) {
      console.error('Fetch Error:', err);
      showMessage('Failed to fetch livestock.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openModal = () => {
    setFormData({ animalType: '', quantity: '', description: '' });
    setEditingId(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('authToken');
    if (!token) {
      showMessage('User not authenticated.', 'error');
      return;
    }

    const payload = {
      animalType: formData.animalType,
      quantity: parseInt(formData.quantity),
      description: formData.description,
    };

    try {
      if (editingId !== null) {
        await axios.put(`${BASE_URL}/livestock/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        });
        showMessage('Livestock updated successfully.', 'success');
      } else {
        await axios.post(`${BASE_URL}/livestock`, payload, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        });
        showMessage('Livestock created successfully.', 'success');
      }

      setModalOpen(false);
      setFormData({ animalType: '', quantity: '', description: '' });
      setEditingId(null);
      fetchLivestock();
    } catch (err: any) {
      console.error('Submit Error:', err.response?.data || err.message);
      if (err.response?.status === 403) {
        showMessage('You are not authorized to perform this action.', 'error');
      } else {
        showMessage('Error creating/updating livestock.', 'error');
      }
    }
  };

  const handleEdit = (livestock: Livestock) => {
    setEditingId(livestock.id);
    setFormData({
      animalType: livestock.animalType,
      quantity: livestock.quantity.toString(),
      description: livestock.description || '',
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      showMessage('User not authenticated.', 'error');
      return;
    }

    try {
      await axios.delete(`${BASE_URL}/livestock/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showMessage('Livestock deleted successfully.', 'success');
      fetchLivestock();
    } catch (err: any) {
      console.error('Delete Error:', err.response?.data || err.message);
      showMessage('Failed to delete livestock.', 'error');
    } finally {
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-extrabold text-black-500 tracking-wide">My Livestock</h2>
        <button
          onClick={openModal}
          className="flex mt-6 bg-amber-500 text-[#2d2f16] px-8 py-3 rounded-lg font-semibold hover:bg-amber-600 transition shadow-lg shadow-amber-100"
          aria-label="Add Livestock"
        >
          <PlusCircle size={24} className="mr-3" /> Add Livestock
        </button>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`p-4 mb-8 rounded-lg text-white flex items-center gap-3 font-semibold text-lg shadow-lg ${
            message.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}
          role="alert"
        >
          {message.type === 'success' ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
          <span>{message.text}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center mt-24">
          <Loader2 className="animate-spin text-amber-600" size={48} />
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {livestockList.map((item) => (
            <li
              key={item.id}
              className="bg-white border border-gray-300 rounded-2xl shadow-lg p-3 flex flex-col justify-between hover:shadow-2xl hover:scale-[1.03] transition-transform duration-300 cursor-default"
              title={`Animal: ${item.animalType}, Quantity: ${item.quantity}`}
            >
              <div>
                <h3 className="text-2xl font-bold text-gray-500 mb-4 tracking-tight">
                  {item.animalType}
                </h3>

                <p className="text-xl font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  Quantity:
                  <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full font-mono text-lg">
                    {item.quantity}
                  </span>
                </p>

                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap min-h-[80px] border-l-4 border-amber-300 pl-4 italic text-lg">
                  {item.description || 'No description provided.'}
                </p>
              </div>

              <div className="flex justify-end gap-6 mt-8">
                <button
                  onClick={() => handleEdit(item)}
                  className="text-amber-700 hover:text-amber-900 transition focus:outline-none"
                  title="Edit"
                  aria-label={`Edit ${item.animalType}`}
                >
                  <Pencil size={26} />
                </button>
                <button
                  onClick={() => setConfirmDeleteId(item.id)}
                  className="text-red-600 hover:text-red-800 transition focus:outline-none"
                  title="Delete"
                  aria-label={`Delete ${item.animalType}`}
                >
                  <Trash2 size={26} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/10 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-lg relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-2 right-2 text-gray-600 hover:text-red-600 focus:outline-none"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-semibold mb-4">
              {editingId ? 'Edit Livestock' : 'Add Livestock'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Animal Type"
                value={formData.animalType}
                onChange={(e) => setFormData({ ...formData, animalType: e.target.value })}
                className="w-full p-3 border rounded focus:ring-2 focus:ring-lightgray-500 focus:outline-none"
                required
                aria-label="Animal Type"
              />
              <input
                type="number"
                placeholder="Quantity"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full p-3 border rounded focus:ring-2 focus:ring-lightgray-500 focus:outline-none"
                required
                min={1}
                aria-label="Quantity"
              />
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-3 border rounded focus:ring-2 focus:ring-lightgray-500 focus:outline-none"
                rows={4}
                aria-label="Description"
              />
              <button
                type="submit"
                className="bg-amber-600 text-white px-6 py-3 rounded-lg hover:bg-amber-700 flex items-center gap-3 font-semibold transition"
              >
                <PlusCircle size={20} /> {editingId ? 'Update' : 'Create'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-sm text-center">
            <h2 className="text-lg font-semibold mb-4">Confirm Deletion</h2>
            <p className="mb-4 text-gray-600">Are you sure you want to delete this livestock entry?</p>
            <div className="flex justify-center gap-6">
              <button
                onClick={() => handleDelete(confirmDeleteId)}
                className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 font-semibold transition"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="bg-gray-300 text-gray-800 px-5 py-2 rounded-lg hover:bg-gray-400 font-semibold transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

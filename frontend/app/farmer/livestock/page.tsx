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
  const [message, setMessage] = useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const API_URL = 'https://veteritech.onrender.com/livestock/livestock';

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
      const res = await axios.get(API_URL);
      setLivestockList(res.data.livestock || []);
    } catch (err) {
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
    const payload = {
      animalType: formData.animalType,
      quantity: parseInt(formData.quantity),
      description: formData.description,
    };

    const token = localStorage.getItem('authToken');
    if (!token) return showMessage('User not authenticated.', 'error');

    try {
      if (editingId !== null) {
        await axios.put(`${API_URL}/${editingId}`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        showMessage('Livestock updated successfully.', 'success');
      } else {
        await axios.post(API_URL, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        showMessage('Livestock created successfully.', 'success');
      }
      setModalOpen(false);
      setFormData({ animalType: '', quantity: '', description: '' });
      setEditingId(null);
      fetchLivestock();
    } catch (err: any) {
      const status = err.response?.status;
      if (status === 403) {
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
    if (!token) return showMessage('User not authenticated.', 'error');

    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      showMessage('Livestock deleted successfully.', 'success');
      fetchLivestock();
    } catch (err) {
      showMessage('Failed to delete livestock.', 'error');
    } finally {
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Livestock</h2>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
        >
          <PlusCircle size={18} />
          Add Livestock
        </button>
      </div>

      {message && (
        <div
          className={`p-3 mb-4 rounded text-white flex items-center gap-2 ${
            message.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {loading ? (
        <Loader2 className="animate-spin" />
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {livestockList.map((item) => (
            <li
              key={item.id}
              className="border p-4 rounded shadow-sm bg-white flex justify-between items-start"
            >
              <div>
                <p className="font-semibold text-lg">
                  {item.animalType}{' '}
                  <span className="text-sm text-gray-600">
                    x{item.quantity}
                  </span>
                </p>
                <p className="text-sm text-gray-600">{item.description}</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(item)}
                  className="text-blue-600 hover:text-blue-800"
                  title="Edit"
                >
                  <Pencil size={18} />
                </button>
                <button
                  onClick={() => setConfirmDeleteId(item.id)}
                  className="text-red-600 hover:text-red-800"
                  title="Delete"
                >
                  <Trash2 size={18} />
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
              className="absolute top-2 right-2 text-gray-600 hover:text-red-600"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-semibold mb-4">
              {editingId ? 'Edit Livestock' : 'Add Livestock'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="Animal Type"
                value={formData.animalType}
                onChange={(e) =>
                  setFormData({ ...formData, animalType: e.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
              <input
                type="number"
                placeholder="Quantity"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData({ ...formData, quantity: e.target.value })
                }
                className="w-full p-2 border rounded"
                required
              />
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full p-2 border rounded"
              />
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-2"
              >
                <PlusCircle size={18} />
                {editingId ? 'Update' : 'Create'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmDeleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-sm text-center">
            <h2 className="text-lg font-semibold mb-4">
              Confirm Deletion
            </h2>
            <p className="mb-4 text-gray-600">
              Are you sure you want to delete this livestock entry?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => handleDelete(confirmDeleteId)}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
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

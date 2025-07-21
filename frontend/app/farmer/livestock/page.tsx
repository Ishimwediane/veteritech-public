'use client';

import React, { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';

interface Livestock {
  id: number;
  name: string;
  breed: string;
  description: string;
}

const STORAGE_KEY = 'livestock_data';

const LivestockDashboard = () => {
  const [livestock, setLivestock] = useState<Livestock[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', breed: '', description: '' });
  const [editItem, setEditItem] = useState<Livestock | null>(null);

  // Load data from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setLivestock(JSON.parse(stored));
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(livestock));
  }, [livestock]);

  const handleAdd = () => {
    const id = Date.now();
    setLivestock([...livestock, { id, ...newItem }]);
    setNewItem({ name: '', breed: '', description: '' });
    setShowAddModal(false);
  };

  const handleUpdate = () => {
    if (!editItem) return;
    setLivestock(prev => prev.map(item => (item.id === editItem.id ? editItem : item)));
    setEditItem(null);
    setShowEditModal(false);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this livestock?')) {
      setLivestock(prev => prev.filter(item => item.id !== id));
    }
  };

  const openEditModal = (item: Livestock) => {
    setEditItem(item);
    setShowEditModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white p-6">
      <div className="max-w-5xl mx-auto bg-white p-8 rounded-xl shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">🐄 My Livestock</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition font-medium"
          >
            + Add Livestock
          </button>
        </div>

        {livestock.length === 0 ? (
          <p className="text-center text-gray-500 py-10 text-lg italic">No livestock added yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border rounded-md text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="px-4 py-2 border">Name</th>
                  <th className="px-4 py-2 border">Breed</th>
                  <th className="px-4 py-2 border">Description</th>
                  <th className="px-4 py-2 border text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {livestock.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 border">{item.name}</td>
                    <td className="px-4 py-2 border">{item.breed}</td>
                    <td className="px-4 py-2 border">{item.description}</td>
                    <td className="px-4 py-2 border text-center space-x-3">
                      <button
                        onClick={() => openEditModal(item)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Edit"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <Modal
          title="Add Livestock"
          onCancel={() => setShowAddModal(false)}
          onConfirm={handleAdd}
          confirmLabel="Add"
        >
          <FormInputs state={newItem} setState={setNewItem} />
        </Modal>
      )}

      {/* Edit Modal */}
      {showEditModal && editItem && (
        <Modal
          title="Edit Livestock"
          onCancel={() => setShowEditModal(false)}
          onConfirm={handleUpdate}
          confirmLabel="Update"
        >
          <FormInputs state={editItem} setState={setEditItem} />
        </Modal>
      )}
    </div>
  );
};

// Modal Component
const Modal = ({
  title,
  onCancel,
  onConfirm,
  confirmLabel,
  children,
}: {
  title: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel: string;
  children: React.ReactNode;
}) => (
  <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
    <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      {children}
      <div className="flex justify-end space-x-2 mt-4">
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);

// Shared form input component
const FormInputs = ({
  state,
  setState,
}: {
  state: { name: string; breed: string; description: string };
  setState: (val: any) => void;
}) => (
  <>
    <input
      type="text"
      placeholder="Name"
      value={state.name}
      onChange={e => setState({ ...state, name: e.target.value })}
      className="w-full mb-3 px-3 py-2 border rounded focus:outline-none"
    />
    <input
      type="text"
      placeholder="Breed"
      value={state.breed}
      onChange={e => setState({ ...state, breed: e.target.value })}
      className="w-full mb-3 px-3 py-2 border rounded focus:outline-none"
    />
    <textarea
      placeholder="Description"
      value={state.description}
      onChange={e => setState({ ...state, description: e.target.value })}
      className="w-full mb-3 px-3 py-2 border rounded resize-none focus:outline-none"
      rows={3}
    />
  </>
);

export default LivestockDashboard;

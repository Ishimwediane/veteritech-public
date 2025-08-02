'use client';

import React from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { StarIcon, XMarkIcon, ShoppingCartIcon } from '@heroicons/react/24/solid';
import { useAuth } from '@/app/context/AuthContext';
import { useState, useEffect } from 'react';
import { Product } from '../context/ProductContext';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  currentUser: any;
  setSelectedProduct: React.Dispatch<React.SetStateAction<Product | null>>;
}

export const ProductModal = ({ product, onClose, onAddToCart, currentUser, setSelectedProduct }: ProductModalProps) => {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ratings, setRatings] = useState<any[]>([]);
  const [fetchingRatings, setFetchingRatings] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (product) fetchRatings();
    setRating(0);
    setComment('');
    setSuccessMsg('');
    setErrorMsg('');
  }, [product]);

  const fetchRatings = async () => {
    if (!product) return;
    setFetchingRatings(true);
    try {
      const res = await fetch(`https://veteritech.onrender.com/products/${product.id}/ratings`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setRatings(data.data);
      }
    } catch {}
    setFetchingRatings(false);
  };

  const handleSubmitRating = async () => {
    if (!product || rating < 1 || rating > 5) return;
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await fetch(`https://veteritech.onrender.com/products/${product.id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment, userId: user?._id }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg('Thank you for your rating!');
        setRating(0);
        setComment('');
        fetchRatings();
      } else {
        setErrorMsg(data.message || 'Failed to submit rating.');
      }
    } catch {
      setErrorMsg('Failed to submit rating.');
    }
    setSubmitting(false);
  };

  if (!product) return null;

  return (
    <Transition appear show={!!product} as={React.Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child as={React.Fragment} enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
          <div className="fixed inset-0 bg-black bg-opacity-60" />
        </Transition.Child>
        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child as={React.Fragment} enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100" leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95">
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-8 text-left align-middle shadow-xl transition-all relative">
                <div className="absolute top-4 right-4">
                  <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 focus:outline-none"><XMarkIcon className="h-7 w-7" /></button>
                </div>
                <div className="flex flex-col md:flex-row gap-8">
                  <div className="md:w-1/2">
                    {product.photo && <img src={product.photo} alt={product.name} className="rounded-lg w-full h-full object-cover max-h-96" />}
                  </div>
                  <div className="md:w-1/2 flex flex-col">
                    <Dialog.Title as="h3" className="text-2xl font-bold leading-6 text-gray-900">{product.name}</Dialog.Title>
                    <div className="mt-2 flex items-center">
                      <div className="flex items-center">{[...Array(5)].map((_, i) => (<StarIcon key={i} className={`h-5 w-5 ${i < Math.round(product.rating) ? 'text-yellow-400' : 'text-gray-300'}`} />))}</div>
                      {/* No reviews count */}
                    </div>
                    <p className="mt-4 text-gray-600">{product.description}</p>
                    <div className="mt-4">
                      <div className="text-sm text-gray-500 mb-2">Category: <span className="font-medium text-gray-800">{product.category}</span></div>
                      <div className="text-sm text-gray-500 mb-2">Fit For: <span className="font-medium text-gray-800">{product.fitForAnimal}</span></div>
                      {product.priceRange && <div className="text-sm text-gray-500 mb-2">Price Range: <span className="font-medium text-gray-800">{product.priceRange}</span></div>}
                    </div>
                    <p className="text-3xl font-extrabold text-[#006838] mt-4">{product.price.toLocaleString()} RWF</p>
                    <button onClick={() => onAddToCart(product)} className="w-full flex items-center justify-center gap-2 bg-[#006838] text-white py-3 rounded-lg font-semibold hover:bg-green-800 transition-colors mt-4"><ShoppingCartIcon className="h-5 w-5" /> Add to Cart</button>
                  </div>
                </div>
                {/* Rating UI */}
                <div className="mt-6 border-t pt-4">
                  <h4 className="font-semibold text-gray-800 mb-2">Rate this product</h4>
                  <div className="flex items-center mb-2">
                    {[1,2,3,4,5].map(star => (
                      <StarIcon
                        key={star}
                        className={`h-7 w-7 cursor-pointer transition-colors ${((hoverRating || rating) >= star) ? 'text-yellow-400' : 'text-gray-300'}`}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        data-testid={`star-${star}`}
                      />
                    ))}
                    {rating > 0 && <span className="ml-2 text-sm text-gray-600">{rating} / 5</span>}
                  </div>
                  <textarea
                    className="w-full border border-gray-300 rounded-md p-2 mb-2"
                    rows={2}
                    placeholder="Leave a comment (optional)"
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                  />
                  <button
                    onClick={handleSubmitRating}
                    disabled={submitting || rating < 1}
                    className="bg-[#006838] text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-800 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Submitting...' : 'Submit Rating'}
                  </button>
                  {successMsg && <div className="text-green-600 mt-2">{successMsg}</div>}
                  {errorMsg && <div className="text-red-600 mt-2">{errorMsg}</div>}
                </div>
                {/* Ratings List */}
                <div className="mt-6 border-t pt-4">
                  <h4 className="font-semibold text-gray-800 mb-2">Recent Ratings</h4>
                  {fetchingRatings ? (
                    <div className="text-gray-500">Loading ratings...</div>
                  ) : ratings.length === 0 ? (
                    <div className="text-gray-500">No ratings yet.</div>
                  ) : (
                    <ul className="space-y-2 max-h-40 overflow-y-auto">
                      {ratings
                        .slice()
                        .sort((a, b) => b.rating - a.rating)
                        .map((r, idx) => (
                          <li key={r.id || idx} className="bg-gray-100 rounded p-2">
                            <div className="flex items-center gap-2 mb-1">
                              {[1,2,3,4,5].map(star => (
                                <StarIcon
                                  key={star}
                                  className={`h-4 w-4 ${r.rating === 5 ? 'text-yellow-400' : (r.rating >= star ? 'text-yellow-400' : 'text-gray-300')}`}
                                />
                              ))}
                              <span className="text-xs text-gray-500 ml-2">{r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 10) : ''}</span>
                            </div>
                            {r.comment && <div className="text-sm text-gray-700">{r.comment}</div>}
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};
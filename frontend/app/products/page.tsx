'use client';

import React, { useState, useEffect, ChangeEvent } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu, PlusCircle } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  fitForAnimal: string;
  price: number;
  priceRange: string;   // stored as "min-max"
  image: string;        // base‑64 after upload
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showProducts, setShowProducts] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  /* form state */
  const [newProduct, setNewProduct] = useState<Omit<Product, 'id' | 'priceRange'>>({
    name: '',
    description: '',
    category: '',
    fitForAnimal: '',
    price: 0,
    image: '',
  });
  /* numeric range fields */
  const [rangeMin, setRangeMin] = useState<number | ''>('');
  const [rangeMax, setRangeMax] = useState<number | ''>('');

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  /* ─── Fetch products ─── */
  const fetchProducts = async () => {
    try {
      const res = await fetch(`${baseUrl}/product`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error();
      setProducts(json.data);
    } catch {
      setErrorMsg('⚠️ Failed to load products.');
    }
  };
  useEffect(() => { fetchProducts(); }, []);

  /* ─── Image upload handler ─── */
  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () =>
      setNewProduct({ ...newProduct, image: reader.result as string });
    reader.readAsDataURL(file);
  };

  /* ─── Add product ─── */
  const handleAddProduct = async () => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!newProduct.name || !newProduct.image) {
      setErrorMsg('Product name and image are required');
      return;
    }
    if (rangeMin === '' || rangeMax === '') {
      setErrorMsg('Range Min and Range Max are required');
      return;
    }
    if (+rangeMin > +rangeMax) {
      setErrorMsg('Range Min cannot be greater than Range Max');
      return;
    }

    /* combine into "min-max" string */
    const productToSend: Omit<Product, 'id'> = {
      ...newProduct,
      priceRange: `${rangeMin}-${rangeMax}`,
    };

    try {
      setLoading(true);
      const res = await fetch(`${baseUrl}/product`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productToSend),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error();
      setProducts([...products, json.data]);
      setSuccessMsg('✅ Product added!');
      /* reset form */
      setNewProduct({
        name: '',
        description: '',
        category: '',
        fitForAnimal: '',
        price: 0,
        image: '',
      });
      setRangeMin('');
      setRangeMax('');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch {
      setErrorMsg('❌ Could not add product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-y-auto">
        {/* Navbar */}
        <div className="bg-white shadow px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-green-900">Product Catalog</h2>
          <Menu className="text-green-800 cursor-pointer md:hidden" />
        </div>

        {/* Add Product */}
        <div className="p-6 bg-white rounded-xl shadow m-4">
          <h3 className="text-xl font-semibold mb-4 text-green-800">Add New Product</h3>

          <div className="grid md:grid-cols-2 gap-4">
            <input
              placeholder="Product Name"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              className="p-2 border rounded text-gray-800 placeholder-gray-600"
            />
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="p-2 border rounded text-gray-800 file:bg-green-800 file:text-white file:border-0"
            />
            <input
              placeholder="Category"
              value={newProduct.category}
              onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
              className="p-2 border rounded text-gray-800 placeholder-gray-600"
            />
            <input
              placeholder="Fit For Animal"
              value={newProduct.fitForAnimal}
              onChange={(e) => setNewProduct({ ...newProduct, fitForAnimal: e.target.value })}
              className="p-2 border rounded text-gray-800 placeholder-gray-600"
            />
            <input
              type="number"
              placeholder="Price"
              value={newProduct.price}
              onChange={(e) =>
                setNewProduct({ ...newProduct, price: parseFloat(e.target.value) || 0 })
              }
              className="p-2 border rounded text-gray-800 placeholder-gray-600"
            />
            {/* Numeric range inputs */}
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Range Min"
                value={rangeMin}
                onChange={(e) => setRangeMin(e.target.value === '' ? '' : +e.target.value)}
                className="p-2 border rounded w-full placeholder-gray-600"
              />
              <input
                type="number"
                placeholder="Range Max"
                value={rangeMax}
                onChange={(e) => setRangeMax(e.target.value === '' ? '' : +e.target.value)}
                className="p-2 border rounded w-full placeholder-gray-600"
              />
            </div>
            <textarea
              placeholder="Description"
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              className="p-2 border rounded text-gray-800 placeholder-gray-600 col-span-2"
            />
          </div>

          <button
            onClick={handleAddProduct}
            disabled={loading}
            className="mt-4 bg-green-800 text-white px-6 py-2 rounded hover:bg-green-700 flex items-center gap-2 disabled:opacity-60"
          >
            <PlusCircle size={18} />
            {loading ? 'Adding...' : 'Add Product'}
          </button>

          {errorMsg && <p className="mt-4 text-red-600 font-medium">{errorMsg}</p>}
          {successMsg && <p className="mt-4 text-green-700 font-medium">{successMsg}</p>}
        </div>

        {/* Toggle view button */}
        <div className="px-6">
          <button
            onClick={() => setShowProducts(!showProducts)}
            className="mb-6 text-sm bg-green-800 text-white px-4 py-2 rounded hover:bg-green-700 transition"
          >
            {showProducts ? 'Hide Products' : 'View Products'}
          </button>
        </div>

        {/* Product grid */}
        {showProducts && (
          <div className="px-6 pb-10 grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition overflow-hidden"
              >
                <img src={p.image} alt={p.name} className="w-full h-48 object-cover" />
                <div className="p-4">
                  <h3 className="text-lg font-bold text-green-900">{p.name}</h3>
                  <p className="text-gray-700 text-sm mt-1">{p.description}</p>
                  <div className="mt-3 text-sm text-gray-600 space-y-1">
                    <p><strong>Category:</strong> {p.category}</p>
                    <p><strong>Fit For:</strong> {p.fitForAnimal}</p>
                    <p><strong>Price:</strong> ${p.price.toFixed(2)}</p>
                    <p><strong>Range:</strong> {p.priceRange}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import { Menu, PlusCircle } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  fitForAnimal: string;
  price: number;
  priceRange: string;
  image: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showProducts, setShowProducts] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [newProduct, setNewProduct] = useState<Omit<Product, 'id'>>({
    name: '',
    description: '',
    category: '',
    fitForAnimal: '',
    price: 0,
    priceRange: '',
    image: '',
  });

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  // ✅ Fetch existing products
  const fetchProducts = async () => {
    try {
      const response = await fetch(`${baseUrl}/product`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load products');
      }

      setProducts(result.data);
    } catch (error) {
      console.error('Fetch products error:', error);
      setErrorMsg('⚠️ Failed to load products.');
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ✅ Add a new product
  const handleAddProduct = async () => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!newProduct.name || !newProduct.image) {
      setErrorMsg('Product name and image are required');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${baseUrl}/product`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Product creation failed');
      }

      setProducts([...products, result.data]);
      setSuccessMsg('✅ Product added successfully!');
      setNewProduct({
        name: '',
        description: '',
        category: '',
        fitForAnimal: '',
        price: 0,
        priceRange: '',
        image: '',
      });

      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (error) {
      console.error('Add product error:', error);
      setErrorMsg('❌ Could not add product. Try again.');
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

        {/* Add Product Form */}
        <div className="p-6 bg-white rounded-xl shadow m-4">
          <h3 className="text-xl font-semibold mb-4 text-green-800">Add New Product</h3>

          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Product Name"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              className="p-2 border rounded text-gray-800 placeholder-gray-600"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={newProduct.image}
              onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
              className="p-2 border rounded text-gray-800 placeholder-gray-600"
            />
            <input
              type="text"
              placeholder="Category"
              value={newProduct.category}
              onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
              className="p-2 border rounded text-gray-800 placeholder-gray-600"
            />
            <input
              type="text"
              placeholder="Fit For Animal"
              value={newProduct.fitForAnimal}
              onChange={(e) => setNewProduct({ ...newProduct, fitForAnimal: e.target.value })}
              className="p-2 border rounded text-gray-800 placeholder-gray-600"
            />
            <input
              type="number"
              placeholder="Price"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) })}
              className="p-2 border rounded text-gray-800 placeholder-gray-600"
            />
            <input
              type="text"
              placeholder="Price Range"
              value={newProduct.priceRange}
              onChange={(e) => setNewProduct({ ...newProduct, priceRange: e.target.value })}
              className="p-2 border rounded text-gray-800 placeholder-gray-600"
            />
            <textarea
              placeholder="Description"
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              className="p-2 border rounded text-gray-800 placeholder-gray-600 col-span-2"
            />
          </div>

          <button
            onClick={handleAddProduct}
            className="mt-4 bg-green-800 text-white px-6 py-2 rounded hover:bg-green-700 flex items-center gap-2"
            disabled={loading}
          >
            <PlusCircle size={18} />
            {loading ? 'Adding...' : 'Add Product'}
          </button>

          {errorMsg && <p className="mt-4 text-red-600 font-medium">{errorMsg}</p>}
          {successMsg && <p className="mt-4 text-green-700 font-medium">{successMsg}</p>}
        </div>

        {/* Toggle Button */}
        <div className="px-6">
          <button
            onClick={() => setShowProducts(!showProducts)}
            className="mb-6 text-sm bg-green-800 text-white px-4 py-2 rounded hover:bg-green-700 transition"
          >
            {showProducts ? 'Hide Products' : 'View Products'}
          </button>
        </div>

        {/* Product Grid */}
        {showProducts && (
          <div className="px-6 pb-10 grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition overflow-hidden"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="text-lg font-bold text-green-900">{product.name}</h3>
                  <p className="text-gray-700 text-sm mt-1">{product.description}</p>
                  <div className="mt-3 text-sm text-gray-600 space-y-1">
                    <p><strong>Category:</strong> {product.category}</p>
                    <p><strong>Fit For:</strong> {product.fitForAnimal}</p>
                    <p><strong>Price:</strong> ${product.price.toFixed(2)}</p>
                    <p><strong>Range:</strong> {product.priceRange}</p>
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

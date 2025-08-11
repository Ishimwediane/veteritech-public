'use client';

import React, { useState, useEffect, ChangeEvent } from 'react';
import Sidebar from '@/app/components/Sidebar';
import { Menu, PlusCircle, X, Pencil, Trash2, Star, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  fitForAnimal: string;
  price: number;
  priceRange: string;
  photo: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showProducts, setShowProducts] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  const [newProduct, setNewProduct] = useState<Omit<Product, 'id'>>({
    name: '',
    description: '',
    category: '',
    fitForAnimal: '',
    price: 0,
    priceRange: '',
    photo: '',
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [editPhotoFile, setEditPhotoFile] = useState<File | null>(null);
  const [showPopularOnly, setShowPopularOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [topClicked, setTopClicked] = useState<{ productId: number; clickCount: number }[]>([]);
  const [productRatings, setProductRatings] = useState<Record<number, number>>({});

  // NEW: State for delete confirmation modal
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`https://veteritech.onrender.com/product`);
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

  // Fetch top-clicked products
  const fetchTopClicked = async () => {
    try {
      const response = await fetch('https://veteritech.onrender.com/products/top-clicked');
      const result = await response.json();
      if (result.success) {
        setTopClicked(result.data.map((item: any) => ({ productId: item.productId, clickCount: Number(item.clickCount) })));
      }
    } catch {}
  };

  // Fetch ratings for all products
  const fetchAllRatings = async (productsList: Product[]) => {
    const ratingsMap: Record<number, number> = {};
    await Promise.all(
      productsList.map(async (product) => {
        try {
          const res = await fetch(`https://veteritech.onrender.com/products/${product.id}/ratings`);
          const data = await res.json();
          if (data.success && Array.isArray(data.data) && data.data.length > 0) {
            const avg = data.data.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / data.data.length;
            ratingsMap[product.id] = avg;
          } else {
            ratingsMap[product.id] = 0;
          }
        } catch {
          ratingsMap[product.id] = 0;
        }
      })
    );
    setProductRatings(ratingsMap);
  };

  useEffect(() => {
    fetchProducts();
    fetchTopClicked();
  }, []);

  useEffect(() => {
    if (products.length > 0) {
      fetchAllRatings(products);
    }
  }, [products]);

  // Filtering logic
  let filteredProducts = products;
  if (showPopularOnly && topClicked.length > 0) {
    const topIds = topClicked.map((item) => item.productId);
    filteredProducts = filteredProducts.filter((p) => topIds.includes(p.id));
    // Sort by click count descending
    filteredProducts = filteredProducts.sort((a, b) => {
      const aClicks = topClicked.find((t) => t.productId === a.id)?.clickCount || 0;
      const bClicks = topClicked.find((t) => t.productId === b.id)?.clickCount || 0;
      return bClicks - aClicks;
    });
  }
  if (minRating > 0) {
    filteredProducts = filteredProducts.filter((p) => (productRatings[p.id] || 0) >= minRating);
  }

  const handleAddProduct = async () => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!newProduct.name || !photoFile) {
      toast.error('Product name and photo are required');
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('name', newProduct.name);
      formData.append('description', newProduct.description);
      formData.append('category', newProduct.category);
      formData.append('fitForAnimal', newProduct.fitForAnimal);
      formData.append('price', newProduct.price.toString());
      formData.append('priceRange', newProduct.priceRange);
      formData.append('photo', photoFile);

      const token = localStorage.getItem('authToken');
      const response = await fetch(`https://veteritech.onrender.com/product`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        toast.error(result.message || 'Product creation failed');
        return;
      }

      setProducts([...products, result.data]);
      toast.success('✅ Product added successfully!');
      setNewProduct({
        name: '',
        description: '',
        category: '',
        fitForAnimal: '',
        price: 0,
        priceRange: '',
        photo: '',
      });
      setPhotoFile(null);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Add product error:', error);
      toast.error('❌ Could not add product. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPhotoFile(e.target.files[0]);
    }
  };

  const handleEditFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setEditPhotoFile(e.target.files[0]);
    }
  };

  // MODIFIED: This function now just opens the confirmation modal
  const handleDeleteProduct = (product: Product) => {
    setProductToDelete(product);
  };

  // NEW: This function handles the actual deletion after confirmation
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      const response = await fetch(`https://veteritech.onrender.com/product/${productToDelete.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        toast.error(result.message || 'Failed to delete product');
        return;
      }
      setProducts(products.filter((p) => p.id !== productToDelete.id));
      toast.success('Product deleted successfully!');
    } catch (err: any) {
      toast.error(err.message || '❌ Failed to delete product.');
    } finally {
      setLoading(false);
      setProductToDelete(null); // Close the modal
    }
  };

  const openEditModal = (product: Product) => {
    setEditProduct(product);
    setEditPhotoFile(null);
    setIsEditModalOpen(true);
  };

  const handleEditProduct = async () => {
    if (!editProduct) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('name', editProduct.name);
      formData.append('description', editProduct.description);
      formData.append('category', editProduct.category);
      formData.append('fitForAnimal', editProduct.fitForAnimal);
      formData.append('price', editProduct.price.toString());
      formData.append('priceRange', editProduct.priceRange);
      if (editPhotoFile) {
        formData.append('photo', editPhotoFile);
      }
      const token = localStorage.getItem('authToken');
      const response = await fetch(`https://veteritech.onrender.com/product/${editProduct.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        toast.error(result.message || 'Failed to update product');
        return;
      }
      setProducts(products.map((p) => (p.id === editProduct.id ? result.data : p)));
      toast.success('✏️ Product updated successfully!');
      setIsEditModalOpen(false);
      setEditProduct(null);
      setEditPhotoFile(null);
    } catch (error) {
      console.error('Edit product error:', error);
      toast.error('❌ Could not update product. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col w-full overflow-y-auto">
        {/* Navbar */}
        <div className="bg-white shadow px-4 lg:px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl lg:text-2xl font-bold text-green-900 pl-8 lg:pl-0">Product Catalog</h2>
        </div>

        {/* Add Product Button */}
        <div className="p-4 lg:p-6">
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-green-800 text-white px-4 lg:px-6 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <PlusCircle size={18} />
            Add Product
          </button>
        </div>

        {/* Success/Error Messages */}
        {successMsg && <p className="px-4 lg:px-6 text-green-700 font-medium">{successMsg}</p>}
        {errorMsg && <p className="px-4 lg:px-6 text-red-600 font-medium">{errorMsg}</p>}

        {/* Toggle & Filters */}
        <div className="px-4 lg:px-6 flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
          <button
            onClick={() => setShowProducts(!showProducts)}
            className="text-sm bg-green-800 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
          >
            {showProducts ? 'Hide Products' : 'View Products'}
          </button>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <label className="flex items-center gap-2 text-green-900 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={showPopularOnly}
                onChange={() => setShowPopularOnly((v) => !v)}
                className="accent-green-700"
              />
              Popular Products
            </label>
            <label className="flex items-center gap-2 text-green-900 font-medium">
              Min Rating:
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="border rounded px-2 py-1 text-green-900"
              >
                <option value={0}>All</option>
                <option value={1}>1+</option>
                <option value={2}>2+</option>
                <option value={3}>3+</option>
                <option value={4}>4+</option>
                <option value={5}>5</option>
              </select>
            </label>
          </div>
        </div>

        {/* Product Grid */}
        {showProducts && (
          <div className="px-4 lg:px-6 pb-10 grid gap-4 lg:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition overflow-hidden relative border border-gray-200"
              >
                <img
                  src={product.photo}
                  alt={product.name}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="text-lg font-bold text-green-900">{product.name}</h3>
                  <p className="text-gray-700 text-sm mt-1">{product.description}</p>
                  <div className="mt-3 text-sm text-gray-600 space-y-1">
                    <p><strong>Category:</strong> {product.category}</p>
                    <p><strong>Fit For:</strong> {product.fitForAnimal}</p>
                    <p><strong>Price:</strong> {product.price.toLocaleString()} RWF</p>
                    <p><strong>Range:</strong> {product.priceRange}</p>
                    <p className="flex items-center gap-1"><strong>Rating:</strong> {productRatings[product.id]?.toFixed(1) || '0.0'} <Star size={16} className="text-yellow-400 inline" /></p>
                    {showPopularOnly && (
                      <p className="flex items-center gap-1"><strong>Clicks:</strong> {topClicked.find((t) => t.productId === product.id)?.clickCount || 0}</p>
                    )}
                  </div>
                  {/* Action Icons Bottom Right */}
                  <div className="absolute bottom-2 right-2 flex gap-2 z-10">
                    <button
                      onClick={() => openEditModal(product)}
                      className="p-1 rounded-full hover:bg-green-100 text-green-700"
                      title="Edit"
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      // MODIFIED: Pass the whole product object to open the modal
                      onClick={() => handleDeleteProduct(product)}
                      className="p-1 rounded-full hover:bg-green-100 text-green-700"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
            <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg relative">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
              <h3 className="text-xl font-semibold mb-4 text-green-800">Add New Product</h3>
              <div className="grid gap-4">
                <input
                  type="text"
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="p-2 border rounded text-gray-800 placeholder-gray-600"
                />
                <input type="file" accept="image/*" onChange={handleFileChange} className="p-2 border rounded text-gray-800 placeholder-gray-600" />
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
                  value={Number.isNaN(newProduct.price) || newProduct.price === undefined ? '' : newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value === '' ? 0 : parseFloat(e.target.value) })}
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
                  className="p-2 border rounded text-gray-800 placeholder-gray-600"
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
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {isEditModalOpen && editProduct && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
            <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg relative">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
              <h3 className="text-xl font-semibold mb-4 text-green-800">Edit Product</h3>
              <div className="grid gap-4">
                <input
                  type="text"
                  placeholder="Product Name"
                  value={editProduct.name}
                  onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value } as Product)}
                  className="p-2 border rounded text-gray-800 placeholder-gray-600"
                />
                <input type="file" accept="image/*" onChange={handleEditFileChange} className="p-2 border rounded text-gray-800 placeholder-gray-600" />
                <input
                  type="text"
                  placeholder="Category"
                  value={editProduct.category}
                  onChange={(e) => setEditProduct({ ...editProduct, category: e.target.value } as Product)}
                  className="p-2 border rounded text-gray-800 placeholder-gray-600"
                />
                <input
                  type="text"
                  placeholder="Fit For Animal"
                  value={editProduct.fitForAnimal}
                  onChange={(e) => setEditProduct({ ...editProduct, fitForAnimal: e.target.value } as Product)}
                  className="p-2 border rounded text-gray-800 placeholder-gray-600"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={editProduct && (Number.isNaN(editProduct.price) || editProduct.price === undefined) ? '' : editProduct?.price}
                  onChange={(e) => setEditProduct({ ...editProduct!, price: e.target.value === '' ? 0 : parseFloat(e.target.value) } as Product)}
                  className="p-2 border rounded text-gray-800 placeholder-gray-600"
                />
                <input
                  type="text"
                  placeholder="Price Range"
                  value={editProduct.priceRange}
                  onChange={(e) => setEditProduct({ ...editProduct, priceRange: e.target.value } as Product)}
                  className="p-2 border rounded text-gray-800 placeholder-gray-600"
                />
                <textarea
                  placeholder="Description"
                  value={editProduct.description}
                  onChange={(e) => setEditProduct({ ...editProduct, description: e.target.value } as Product)}
                  className="p-2 border rounded text-gray-800 placeholder-gray-600"
                />
              </div>
              <button
                onClick={handleEditProduct}
                className="mt-4 bg-green-800 text-white px-6 py-2 rounded hover:bg-green-700 flex items-center gap-2"
                disabled={loading}
              >
                <Pencil size={18} />
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              {errorMsg && <p className="mt-4 text-red-600 font-medium">{errorMsg}</p>}
            </div>
          </div>
        )}

        {/* NEW: DELETE CONFIRMATION MODAL */}
        {productToDelete && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
                <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md mx-auto">
                    <div className="text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                            <AlertTriangle className="h-6 w-6 text-red-600" aria-hidden="true" />
                        </div>
                        <h3 className="mt-4 text-lg font-semibold text-gray-900">Delete Product</h3>
                        <div className="mt-2">
                            <p className="text-sm text-gray-600">
                                Are you sure you want to delete <span className="font-bold">{productToDelete.name}</span>? 
                                This action is permanent.
                            </p>
                        </div>
                    </div>
                    <div className="mt-6 flex gap-3 justify-end">
                        <button
                            type="button"
                            onClick={() => setProductToDelete(null)}
                            className="inline-flex justify-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleConfirmDelete}
                            disabled={loading}
                            className="inline-flex justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 disabled:opacity-50"
                        >
                            {loading ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}
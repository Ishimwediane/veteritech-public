'use client';

import React, { useState, useEffect } from 'react';
import { useCart } from '@/app/context/CartContext';
import { useAuth } from '@/app/context/AuthContext';
import { useProducts, Product } from '../../context/ProductContext';
import { ProductModal } from '@/app/components/ProductModal';
import { StarIcon, ShoppingCartIcon, CheckCircleIcon, BoltIcon } from '@heroicons/react/24/solid';

const ProductsPage = () => {
  const { addToCart } = useCart();
  const { user: currentUser } = useAuth();
  const { products, isLoading, error, refresh } = useProducts();

  const [addedToCartId, setAddedToCartId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [animalFilter, setAnimalFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const productsPerPage = 8;

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];
  const animals = ['All', ...Array.from(new Set(products.map(p => p.fitForAnimal)))]

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    setAddedToCartId(product.id);
    setTimeout(() => setAddedToCartId(null), 2000);
  };
  
  const handleBuyNow = (product: Product) => {
    const whatsappNumber = '15551234567';
    const businessName = "Veteri-Tech";
    let message = `Hello ${businessName}! I would like to purchase the following item immediately:\n\n*Product:* ${product.name}\n*Price:* ${product.price.toLocaleString()} RWF\n\nPlease provide payment and delivery details.`;
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleProductClick = async (productId: number) => {
    try {
      await fetch(`https://veteritech.onrender.com/products/${productId}/click`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?._id }),
      });
    } catch (e) {
    }
  };

  const filteredProducts = React.useMemo(() => {
    return products
      .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .filter(p => p.rating >= ratingFilter)
      .filter(p => categoryFilter === 'All' || p.category === categoryFilter)
      .filter(p => animalFilter === 'All' || p.fitForAnimal === animalFilter)
      .sort((a, b) => b.rating - a.rating); // Sort by rating high to low
  }, [products, searchTerm, ratingFilter, categoryFilter, animalFilter]);
  
  const currentProducts = filteredProducts.slice((currentPage - 1) * productsPerPage, currentPage * productsPerPage);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  if (isLoading) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-900">Our Premium Products</h1>
            <p className="text-lg text-gray-600 mt-4 max-w-2xl mx-auto">Find the best, vet-approved products for your beloved companions and livestock.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col animate-pulse">
                <div className="h-56 w-full bg-gray-200" />
                <div className="p-5 flex flex-col flex-grow">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-full mb-4" />
                  <div className="flex justify-between items-center mt-4">
                    <div className="h-6 w-20 bg-gray-200 rounded" />
                    <div className="h-5 w-12 bg-gray-200 rounded" />
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <div className="h-10 bg-gray-200 rounded col-span-2" />
                    <div className="h-10 bg-gray-200 rounded" />
                    <div className="h-10 bg-gray-200 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  if (error) {
    return <div className="flex justify-center items-center min-h-[60vh]"><div className="text-xl font-semibold text-red-600">{error}</div></div>;
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12"><h1 className="text-4xl lg:text-5xl font-extrabold text-gray-900">Our Premium Products</h1><p className="text-lg text-gray-600 mt-4 max-w-2xl mx-auto">Find the best, vet-approved products for your beloved companions and livestock.</p></div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10 p-6 bg-white rounded-xl shadow-md border border-gray-200">
          <div><label htmlFor="search" className="block text-sm font-medium text-gray-700">Search Products</label><input type="text" id="search" placeholder="e.g., Health Monitor" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-[#006838] focus:border-[#006838]" /></div>
          <div><label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label><select id="category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-[#006838] focus:border-[#006838] py-2">{categories.map(cat => (<option key={cat} value={cat}>{cat}</option>))}</select></div>
          <div><label htmlFor="animal" className="block text-sm font-medium text-gray-700">Animal</label><select id="animal" value={animalFilter} onChange={e => setAnimalFilter(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-[#006838] focus:border-[#006838] py-2">{animals.map(animal => (<option key={animal} value={animal}>{animal}</option>))}</select></div>
          <div><label className="block text-sm font-medium text-gray-700">Min Rating</label><div className="flex items-center mt-1 space-x-1">{[1, 2, 3, 4, 5].map((star) => <StarIcon key={star} onClick={() => setRatingFilter(star)} className={`h-8 w-8 cursor-pointer transition-colors ${ratingFilter >= star ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-300'}`}/>)}{ratingFilter > 0 && <button onClick={() => setRatingFilter(0)} className="text-xs text-gray-500 hover:text-red-500 ml-2">Clear</button>}</div></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {currentProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 cursor-pointer"
              onClick={() => handleProductClick(product.id)}
            >
              {product.photo && (
                <div className="relative">
                  <img src={product.photo} alt={product.name} className="h-56 w-full object-cover"/>
                </div>
              )}
              <div className="p-5 flex flex-col flex-grow">
                <h3 className="text-lg font-bold text-gray-900 truncate">{product.name}</h3>
                <p className="mt-2 text-gray-600 text-sm flex-grow h-10">{product.description}</p>
                <div className="flex justify-between items-center mt-4"><p className="text-xl font-extrabold text-[#006838]">{product.price.toLocaleString()} RWF</p><div className="flex items-center"><StarIcon className="h-5 w-5 text-yellow-400 mr-1"/><span className="text-sm text-gray-600">{product.rating}</span></div></div>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button onClick={(e) => { e.stopPropagation(); handleAddToCart(product); }} className={`w-full flex items-center justify-center col-span-2 px-4 py-2 text-white font-semibold rounded-lg transition-all duration-300 ${addedToCartId === product.id ? 'bg-green-500' : 'bg-[#006838] hover:bg-green-800'}`}>{addedToCartId === product.id ? (<><CheckCircleIcon className="h-5 w-5 mr-2" /> Added!</>) : (<><ShoppingCartIcon className="h-5 w-5 mr-2" /> Add to Cart</>)}</button>
                  <button onClick={(e) => { e.stopPropagation(); handleBuyNow(product); }} className="w-full flex items-center justify-center px-4 py-2 bg-green-800 text-white font-semibold rounded-lg hover:bg-amber-600 transition-colors"><BoltIcon className="h-5 w-5 mr-2" />Buy Now</button>
                  <button onClick={(e) => { e.stopPropagation(); handleProductClick(product.id); setSelectedProduct(product); }} className="w-full px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-100 transition-colors">Details</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex justify-center items-center space-x-2">{Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (<button key={pageNumber} onClick={() => setCurrentPage(pageNumber)} className={`px-4 py-2 rounded-md text-sm font-medium ${currentPage === pageNumber ? 'bg-[#006838] text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}>{pageNumber}</button>))}</div>
      </div>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onAddToCart={handleAddToCart} currentUser={currentUser} setSelectedProduct={setSelectedProduct}/>
    </div>
  );
};

export default ProductsPage; 
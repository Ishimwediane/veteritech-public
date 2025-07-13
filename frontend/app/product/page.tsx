'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { products, Product, Review, User, dummyUser } from '@/data/dummy-products';
import { Dialog, Transition } from '@headlessui/react';
import { StarIcon, XMarkIcon, HeartIcon, ShoppingCartIcon } from '@heroicons/react/24/solid';

const ProductsPage = () => {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceFilter, setPriceFilter] = useState(200);
  const [ratingFilter, setRatingFilter] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const productsPerPage = 4;

  const filteredProducts = React.useMemo(() => {
    return products
      .filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()))
      .filter(p => p.price <= priceFilter)
      .filter(p => p.rating >= ratingFilter);
  }, [searchTerm, priceFilter, ratingFilter]);

  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const handleAction = (callback: () => void) => {
    if (!currentUser) {
      router.push('/login');
    } else {
      callback();
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Our Products</h1>
          <p className="text-lg text-gray-600 mt-2">
            Find the best products for your beloved companions.
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <label className="flex items-center cursor-pointer">
            <span className="mr-3 text-gray-700 font-medium">Logged Out</span>
            <div className="relative">
              <input
                type="checkbox"
                checked={!!currentUser}
                onChange={() => setCurrentUser(currentUser ? null : dummyUser)}
                className="sr-only"
              />
              <div className="block bg-gray-600 w-14 h-8 rounded-full"></div>
              <div
                className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${
                  currentUser ? 'transform translate-x-full bg-brand-green' : ''
                }`}
              ></div>
            </div>
            <span className="ml-3 text-gray-700 font-medium">
              Logged In {currentUser ? `as ${currentUser.name}` : ''}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 p-6 bg-white rounded-lg shadow-md">
          <div>
            <label
              htmlFor="search"
              className="block text-sm font-medium text-gray-700"
            >
              Search Products
            </label>
            <input
              type="text"
              id="search"
              placeholder="e.g., Health Monitor"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-brand-green focus:border-brand-green"
            />
          </div>
          <div>
            <label
              htmlFor="price"
              className="block text-sm font-medium text-gray-700"
            >
              Max Price: ${priceFilter}
            </label>
            <input
              type="range"
              id="price"
              min="0"
              max="200"
              value={priceFilter}
              onChange={(e) => setPriceFilter(Number(e.target.value))}
              className="mt-2 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-green"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Min Rating
            </label>
            <div className="flex items-center mt-1 space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <StarIcon
                  key={star}
                  onClick={() => setRatingFilter(star)}
                  className={`h-8 w-8 cursor-pointer ${
                    ratingFilter >= star ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                />
              ))}
              {ratingFilter > 0 && (
                <button
                  onClick={() => setRatingFilter(0)}
                  className="text-xs text-gray-500 hover:text-red-500 ml-2"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {currentProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col md:flex-row"
            >
              <div className="md:w-1/3">
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6 flex flex-col justify-between md:w-2/3">
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bold text-gray-900">
                      {product.title}
                    </h3>
                    <p className="text-xl font-semibold text-brand-green">
                      ${product.price}
                    </p>
                  </div>
                  <div className="flex items-center mt-1">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <StarIcon
                          key={i}
                          className={`h-5 w-5 ${
                            i < Math.round(product.rating)
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500 ml-2">
                      ({product.reviewsCount} reviews)
                    </span>
                  </div>
                  <p
                    className={`mt-2 text-sm font-semibold ${
                      product.stockStatus === 'In Stock'
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {product.stockStatus}
                  </p>
                  <p className="mt-3 text-gray-600 text-sm leading-relaxed">
                    {product.shortDescription}
                  </p>
                </div>
                <div className="mt-4 flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() =>
                      handleAction(() =>
                        alert(`"${product.title}" added to cart!`)
                      )
                    }
                    disabled={product.stockStatus === 'Out of Stock'}
                    className="flex-1 flex items-center justify-center px-4 py-2 bg-[#006838] text-white font-semibold rounded-lg hover:bg-green-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    <ShoppingCartIcon className="h-5 w-5 mr-2" /> Add to Cart
                  </button>
                  <button
                    onClick={() =>
                      handleAction(() =>
                        alert(`"${product.title}" added to wishlist!`)
                      )
                    }
                    className="flex items-center justify-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <HeartIcon className="h-5 w-5 text-red-500" />
                  </button>
                  <button
                    onClick={() => setSelectedProduct(product)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Read More
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex justify-center items-center space-x-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(
            (pageNumber) => (
              <button
                key={pageNumber}
                onClick={() => setCurrentPage(pageNumber)}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  currentPage === pageNumber
                    ? 'bg-brand-green text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {pageNumber}
              </button>
            )
          )}
        </div>
      </div>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(prod) =>
          handleAction(() => alert(`"${prod.title}" added to cart!`))
        }
        currentUser={currentUser}
        setSelectedProduct={setSelectedProduct}
      />
    </div>
  );
};

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  currentUser: User | null;
  setSelectedProduct: React.Dispatch<React.SetStateAction<Product | null>>;
}

const ProductModal = ({
  product,
  onClose,
  onAddToCart,
  currentUser,
  setSelectedProduct,
}: ProductModalProps) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  React.useEffect(() => {
    if (product) {
      setReviews(product.reviews);
      setNewComment('');
      setNewRating(0);
    }
  }, [product]);

  if (!product) return null;

  const hasPurchased = currentUser?.purchaseHistory.includes(product.id);
  const hasAlreadyReviewed =
    currentUser && reviews.some((review) => review.author === currentUser.name);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !hasPurchased || hasAlreadyReviewed) return;
    if (!newComment || newRating === 0) {
      alert('Please provide a rating and a comment.');
      return;
    }
    const newReview: Review = {
      id: Date.now(),
      author: currentUser.name,
      rating: newRating,
      comment: newComment,
      date: new Date().toISOString().split('T')[0],
    };
    setReviews([...reviews, newReview]);
    setNewComment('');
    setNewRating(0);
  };

  const relatedProducts = products
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const ReviewFormComponent = () => {
    if (!currentUser) {
      return (
        <div className="text-center bg-gray-100 p-6 rounded-lg">
          <p className="font-semibold text-gray-800">Want to share your thoughts?</p>
          <p className="text-gray-600 mt-1">
            You must be logged in to leave a review.
          </p>
          <Link
            href="/login"
            className="mt-4 inline-block px-6 py-2 bg-[#006838] text-white font-semibold rounded-lg hover:bg-green-800 transition-colors"
          >
            Log In
          </Link>
        </div>
      );
    }
    if (!hasPurchased) {
      return (
        <div className="text-center bg-yellow-50 p-6 rounded-lg border border-yellow-200">
          <p className="font-semibold text-yellow-800">Verified Purchase Required</p>
          <p className="text-yellow-700 mt-1">
            You must purchase this product before leaving a review.
          </p>
        </div>
      );
    }
    if (hasAlreadyReviewed) {
      return (
        <div className="text-center bg-green-50 p-6 rounded-lg border border-green-200">
          <p className="font-semibold text-green-800">Thanks for your review!</p>
          <p className="text-green-700 mt-1">
            You have already reviewed this product.
          </p>
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmitReview} className="mt-6 space-y-4">
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Your Rating
          </label>
          <div className="flex items-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <StarIcon
                key={star}
                className={`h-8 w-8 cursor-pointer ${
                  (hoverRating || newRating) >= star
                    ? 'text-yellow-400'
                    : 'text-gray-300'
                }`}
                onClick={() => setNewRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
              />
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="comment" className="block font-semibold text-gray-700 mb-1">
            Your Review
          </label>
          <textarea
            id="comment"
            rows={4}
            className="w-full border rounded-md p-2 resize-none focus:outline-none focus:ring-2 focus:ring-brand-green"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write your review here..."
            required
          />
        </div>
        <button
          type="submit"
          className="px-6 py-2 bg-[#006838] text-white rounded-lg font-semibold hover:bg-green-800 transition-colors"
        >
          Submit Review
        </button>
      </form>
    );
  };

  return (
    <Transition appear show={!!product} as={React.Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={React.Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-50" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-6 text-center">
            <Transition.Child
              as={React.Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-5xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                  <Dialog.Title
                    as="h3"
                    className="text-2xl font-bold text-gray-900"
                  >
                    {product.title}
                  </Dialog.Title>
                  <button
                    type="button"
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-7 w-7" />
                  </button>
                </div>

                <div className="flex flex-col md:flex-row gap-6">
                  <div className="md:w-1/2">
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="rounded-lg w-full object-cover max-h-96"
                    />
                    <p className="mt-4 text-green-700 font-semibold">
                      {product.stockStatus}
                    </p>
                    <p className="mt-2 font-semibold text-xl text-brand-green">
                      ${product.price.toFixed(2)}
                    </p>
                    <div className="flex items-center mt-1">
                      {[...Array(5)].map((_, i) => (
                        <StarIcon
                          key={i}
                          className={`h-6 w-6 ${
                            i < Math.round(product.rating)
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-sm text-gray-600">
                        ({product.reviewsCount} reviews)
                      </span>
                    </div>
                    <button
                      onClick={() => onAddToCart(product)}
                      disabled={product.stockStatus === 'Out of Stock'}
                      className="mt-6 w-full flex items-center justify-center gap-2 bg-[#006838] text-white py-3 rounded-lg font-semibold hover:bg-green-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                    >
                      <ShoppingCartIcon className="h-5 w-5" /> Add to Cart
                    </button>
                  </div>

                  <div className="md:w-1/2 flex flex-col justify-between">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">
                        Product Details
                      </h4>
                      <p className="text-gray-700">{product.longDescription}</p>

                      <div className="mt-6">
                        <h5 className="font-semibold mb-1 text-gray-900">Specifications:</h5>
                        {product.specifications && Object.entries(product.specifications).length > 0 ? (
                          <dl className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4 text-sm">
                            {Object.entries(product.specifications).map(([key, value]) => (
                              <div key={key} className="flex justify-between border-b py-1">
                                <dt className="font-medium text-gray-900">{key}</dt>
                                <dd className="text-gray-700">{value}</dd>
                              </div>
                            ))}
                          </dl>
                        ) : (
                          <p className="text-gray-500">No specifications available.</p>
                        )}
                      </div>

                      <div className="mt-6">
                        <h5 className="font-semibold mb-1 text-gray-900">Delivery Information:</h5>
                        <p className="text-gray-700">{product.deliveryInfo}</p>
                      </div>

                      <div className="mt-6">
                        <h5 className="font-semibold mb-1 text-gray-900">Returns Policy:</h5>
                        <p className="text-gray-700">{product.returnsInfo}</p>
                      </div>
                    </div>

                    <div className="mt-8 border-t pt-6">
                      <h4 className="text-lg font-semibold text-gray-800 mb-4">
                        Customer Reviews
                      </h4>
                      {reviews.length === 0 && (
                        <p className="text-gray-600">No reviews yet. Be the first to review!</p>
                      )}
                      <ul className="space-y-4 max-h-48 overflow-y-auto">
                        {reviews.map((review) => (
                          <li key={review.id} className="border p-3 rounded-lg bg-gray-50">
                            <div className="flex justify-between items-center">
                              <p className="font-semibold">{review.author}</p>
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <StarIcon
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="mt-1 text-sm text-gray-700">{review.comment}</p>
                            <p className="text-xs text-gray-400 mt-1">{review.date}</p>
                          </li>
                        ))}
                      </ul>
                      <ReviewFormComponent />
                    </div>

                    <div className="mt-8 border-t pt-6">
                      <h4 className="text-lg font-semibold text-gray-800 mb-4">
                        You May Also Like
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {products
                          .filter((p) => p.id !== product.id)
                          .slice(0, 3)
                          .map((relProd) => (
                            <div
                              key={relProd.id}
                              className="border rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer"
                              onClick={() => {
                                onClose();
                                setTimeout(() => setSelectedProduct(relProd), 300);
                              }}
                            >
                              <img
                                src={relProd.imageUrl}
                                alt={relProd.title}
                                className="h-24 w-24 mx-auto rounded-md object-cover"
                              />
                              <p className="text-sm font-semibold mt-2">{relProd.title}</p>
                              <p className="text-sm text-[#006838] font-bold">${relProd.price}</p>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ProductsPage;

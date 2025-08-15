'use client';

import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import Link from 'next/link';
import { TrashIcon } from '@heroicons/react/24/outline';

const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, totalPrice } = useCart();

  // State to hold the dynamic WhatsApp number fetched from the API
  const [whatsappNumber, setWhatsappNumber] = useState<string | null>(null);
  
  // Loading state to manage the UI while the API call is in progress
  const [isLoading, setIsLoading] = useState(true);

  // useEffect hook to fetch the contact number when the component first loads
  useEffect(() => {
    const fetchContactNumber = async () => {
      // Construct the full, absolute URL for the API endpoint
      // This uses an environment variable for flexibility between local dev and production
      const apiUrl = "https://veteritech.onrender.com/users/config/whatsapp-number";

      try {
        console.log(`Fetching WhatsApp number from: ${apiUrl}`); // Helpful for debugging
        const response = await fetch(apiUrl);

        // Check if the network request was successful
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to fetch contact number. Status: ${response.status}. Details: ${errorText}`);
        }

        const data = await response.json();
        
        // Check if the API response itself indicates success
        if (data.success && data.data.phoneNumber) {
          setWhatsappNumber(data.data.phoneNumber);
        } else {
          // Handle cases where the API call worked but didn't return a number
          throw new Error(data.message || 'Phone number not found in API response.');
        }

      } catch (error) {
        console.error("Error loading WhatsApp number:", error);
        // In case of an error, whatsappNumber remains null, and the button stays disabled
      } finally {
        // Stop the loading state whether the fetch succeeded or failed
        setIsLoading(false);
      }
    };

    fetchContactNumber();
  }, []); // The empty dependency array [] ensures this effect runs only once on mount

  const handleCheckout = () => {
    // Prevent action if the number hasn't loaded or the cart is empty
    if (!whatsappNumber || cart.length === 0) return;

    // Construct the WhatsApp message with order details
    let message = "Hello Veteri-Tech! I would like to order the following items:\n\n";
    cart.forEach(item => {
      message += `- ${item.name} (x${item.quantity}) - ${(item.price * item.quantity).toLocaleString()} RWF\n`;
    });
    message += `\n*Total: ${totalPrice.toLocaleString()} RWF*\n\n`;
    message += "Please let me know the next steps for payment and delivery.";

    // Create the WhatsApp click-to-chat URL
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    
    // Open the URL in a new tab
    window.open(whatsappUrl, '_blank');
    
    // Clear the cart after initiating the checkout process
    clearCart();
  };


  return (
    <div className="bg-gray-100 min-h-screen py-12">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Your Shopping Cart</h1>

        {cart.length === 0 ? (
          <div className="text-center bg-white p-10 rounded-lg shadow-md">
            <p className="text-xl text-gray-600">Your cart is empty.</p>
            <Link href="/product" className="mt-6 inline-block px-8 py-3 bg-[#006838] text-white font-semibold rounded-lg hover:bg-green-800 transition-colors">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items */}
            <div className="lg:w-2/3 bg-white p-6 rounded-lg shadow-md">
              <ul className="divide-y divide-gray-200">
                {cart.map(item => (
                  <li key={item.id} className="flex items-center py-6">
                    <img src={item.photo} alt={item.name} className="h-24 w-24 rounded-md object-cover mr-6" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-gray-800">{item.name}</h3>
                      <p className="text-gray-500">{item.price.toLocaleString()} RWF</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                        className="w-16 p-2 border border-gray-300 rounded-md text-center"
                      />
                      <p className="font-semibold w-20 text-right">{(item.price * item.quantity).toLocaleString()} RWF</p>
                      <button onClick={() => removeFromCart(item.id)} className="text-gray-500 hover:text-red-600">
                        <TrashIcon className="h-6 w-6" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Order Summary */}
            <div className="lg:w-1/3">
              <div className="bg-white p-6 rounded-lg shadow-md sticky top-24">
                <h2 className="text-xl font-bold border-b pb-4 mb-4">Order Summary</h2>
                <div className="flex justify-between mb-2 text-gray-600">
                  <span>Subtotal</span>
                  <span>{totalPrice.toLocaleString()} RWF</span>
                </div>
                 <div className="flex justify-between mb-4 text-gray-600">
                  <span>Shipping</span>
                  <span>Calculated at next step</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-4">
                  <span>Total</span>
                  <span>{totalPrice.toLocaleString()} RWF</span>
                </div>
                <button 
                  onClick={handleCheckout} 
                  disabled={isLoading || !whatsappNumber} // Button is disabled while loading or if number is not found
                  className="mt-6 w-full py-3 bg-green-700 text-white font-bold rounded-lg hover:bg-green-800 transition-all text-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Loading Contact...' : 'Checkout via WhatsApp'}
                </button>
                {/* Conditionally render a helpful error message if checkout is unavailable */}
                {!isLoading && !whatsappNumber && (
                    <p className="text-center text-red-500 text-sm mt-2">
                        Checkout is currently unavailable. Please try again later.
                    </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
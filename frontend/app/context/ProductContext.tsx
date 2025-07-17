"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

// Product type matches backend fields
export type Product = {
  id: number;
  name: string;
  description?: string;
  category: string;
  fitForAnimal: string;
  photo?: string;
  price: number;
  rating: number;
  priceRange?: string;
};

interface ProductContextType {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = () => {
    setIsLoading(true);
    setError(null);
    fetch("https://veteritech.onrender.com/product")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch products");
        return res.json();
      })
      .then((data) => {
        setProducts(Array.isArray(data.data) ? data.data : []);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Unknown error");
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <ProductContext.Provider value={{ products, isLoading, error, refresh: fetchProducts }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error("useProducts must be used within a ProductProvider");
  }
  return context;
}; 
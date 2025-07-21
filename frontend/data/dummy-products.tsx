<<<<<<< HEAD
export interface User {
  id: string;
  name: string;
  purchaseHistory: number[]; 
}

export const dummyUser: User = {
  id: 'user123',
  name: 'Alice',
  purchaseHistory: [1, 3, 5], 
};

export interface Review {
  id: number;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: number;
  title: string;
  price: number;
  rating: number;
  reviewsCount: number;
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  imageUrl: string;
  shortDescription: string;
  longDescription: string;
  specifications: { [key: string]: string };
  deliveryInfo: string;
  returnsInfo: string;
  reviews: Review[];
}

export const products: Product[] = [
  {
    id: 1,
    title: 'Advanced Pet Health Monitor',
    price: 199.99,
    rating: 4.8,
    reviewsCount: 152,
    stockStatus: 'In Stock',
    imageUrl: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&q=80&w=400',
    shortDescription: 'Track vital signs, activity levels, and get real-time health alerts for your beloved pet.',
    longDescription: 'Our Advanced Pet Health Monitor is a state-of-the-art wearable device that gives you peace of mind. It continuously tracks heart rate, respiration, and activity, syncing wirelessly to your smartphone. Set custom alerts and share data directly with your veterinarian.',
    specifications: { 'Battery Life': '7 days', 'Connectivity': 'Bluetooth 5.0', 'Water Resistance': 'IP67', 'Weight': '25g' },
    deliveryInfo: 'Ships within 24 hours. Standard delivery 3-5 business days.',
    returnsInfo: '30-day money-back guarantee. No questions asked.',
    reviews: [
        { id: 101, author: 'Dr. Emily Carter', rating: 5, comment: 'An invaluable tool for monitoring post-op patients remotely. Highly recommend!', date: '2023-10-15'},
        { id: 102, author: 'John S.', rating: 4, comment: 'Gives me peace of mind about my senior dog. The app is a bit clunky but the data is great.', date: '2023-09-22'},
    ]
  },
  {
    id: 2,
    title: 'Automatic Smart Feeder',
    price: 89.50,
    rating: 4.5,
    reviewsCount: 210,
    stockStatus: 'In Stock',
    imageUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?ixlib=rb-4.0.3&q=80&w=400',
    shortDescription: 'Schedule and manage your pet’s meals from anywhere with our app-controlled smart feeder.',
    longDescription: 'Never miss a feeding again. The Automatic Smart Feeder allows you to schedule portion-controlled meals for your pet. It features a backup battery, a voice recorder to call your pet for meals, and an easy-to-clean design.',
    specifications: { 'Capacity': '4L', 'Portion Size': '10g - 100g', 'Power': 'DC Adapter + 3x D-Cell Batteries', 'App Control': 'Yes (iOS/Android)' },
    deliveryInfo: 'Standard delivery 3-5 business days.',
    returnsInfo: 'Easy returns within 30 days.',
    reviews: [
        { id: 201, author: 'Sarah K.', rating: 5, comment: 'Lifesaver for my busy work schedule. My cat loves hearing my voice recording at mealtime!', date: '2023-11-01'},
        { id: 202, author: 'Mike P.', rating: 4, comment: 'Works well, but the portion sizes can be a little inconsistent sometimes.', date: '2023-10-18'},
    ]
  },
  {
    id: 3,
    title: 'Eco-Friendly Grooming Kit',
    price: 49.99,
    rating: 4.2,
    reviewsCount: 98,
    stockStatus: 'Low Stock',
    imageUrl: 'https://images.unsplash.com/photo-1597626133663-53df9633b798?ixlib=rb-4.0.3&q=80&w=400',
    shortDescription: 'A complete set of sustainable, all-natural grooming tools and products for a healthy coat.',
    longDescription: 'Go green with your grooming routine. This kit includes a bamboo brush, organic shampoo, paw balm, and nail clippers, all made from sustainable and pet-safe materials.',
    specifications: { 'Included': 'Brush, Shampoo (250ml), Paw Balm, Clippers', 'Materials': 'Bamboo, Organic Ingredients', 'Scent': 'Lavender & Chamomile' },
    deliveryInfo: 'Ships in 1-2 business days.',
    returnsInfo: '30-day return policy on unopened products.',
    reviews: []
  },
  {
    id: 4,
    title: 'Portable Pet Carrier',
    price: 65.00,
    rating: 4.9,
    reviewsCount: 340,
    stockStatus: 'In Stock',
    imageUrl: 'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?ixlib=rb-4.0.3&q=80&w=400',
    shortDescription: 'Airline-approved, comfortable, and secure carrier for safe travels with your small pet.',
    longDescription: 'Travel with confidence. Our carrier features mesh ventilation on all sides, a plush fleece bed, locking zippers, and multiple pockets for storage. It meets most airline under-seat requirements.',
    specifications: { 'Dimensions': '17.5"L x 11"W x 11"H', 'Max Weight': '16 lbs (7kg)', 'Material': 'Durable Polyester', 'Airline Approved': 'Yes' },
    deliveryInfo: 'Next-day delivery available.',
    returnsInfo: '30-day money-back guarantee.',
    reviews: []
  },
  {
    id: 5,
    title: 'Veterinary First-Aid Kit',
    price: 39.99,
    rating: 4.7,
    reviewsCount: 88,
    stockStatus: 'In Stock',
    imageUrl: 'https://plus.unsplash.com/premium_photo-1664475459929-459173005393?ixlib=rb-4.0.3&q=80&w=400',
    shortDescription: 'Be prepared for any minor injury with this comprehensive 75-piece vet-approved first-aid kit.',
    longDescription: 'A must-have for every pet owner. This kit includes bandages, antiseptic wipes, gauze, medical tape, a digital thermometer, and a pet first-aid guide, all in a durable carrying case.',
    specifications: { 'Pieces': '75', 'Case': 'Hard-shell, water-resistant', 'Includes Guide': 'Yes' },
    deliveryInfo: 'Standard delivery 3-5 business days.',
    returnsInfo: 'Hassle-free returns within 60 days.',
    reviews: []
  },
  {
    id: 6,
    title: 'Durable Chew Toy Set (3-Pack)',
    price: 24.99,
    rating: 4.4,
    reviewsCount: 450,
    stockStatus: 'Out of Stock',
    imageUrl: 'https://images.unsplash.com/photo-1615751072497-5f5169225a16?ixlib=rb-4.0.3&q=80&w=400',
    shortDescription: 'A set of three virtually indestructible chew toys designed for aggressive chewers.',
    longDescription: 'Save your furniture! This set is made from non-toxic, ultra-durable rubber designed to withstand even the most powerful jaws. Each toy has a unique texture to promote dental health.',
    specifications: { 'Pack Size': '3 Toys', 'Material': 'Natural Rubber, Non-toxic', 'For': 'Medium to Large Breeds' },
    deliveryInfo: 'Currently out of stock. Sign up for notifications.',
    returnsInfo: 'Lifetime replacement guarantee if destroyed.',
    reviews: []
  }
];
=======
// // app/data/dummy-products.ts

// // The User type - unified for the whole app
// export interface User {
//   id: number;
//   name: string;
//   email: string;
//   role: 'user' | 'farmer' | 'veterinarian' | 'admin';
//   purchaseHistory: number[];
// }

// // The Review type
// export interface Review {
//   id: number;
//   author: string;
//   rating: number;
//   comment: string;
//   date: string;
// }

// // The Product type - This MUST match your backend controller and frontend usage
// export interface Product {
//   id: number;
//   name: string;
//   photo: string;
//   price: number;
//   rating: number;
//   reviewsCount: number;
//   stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
//   category: string;
//   fitForAnimal: string;
//   shortDescription: string;
//   longDescription: string;
//   specifications: Record<string, string>;
//   deliveryInfo: string;
//   returnsInfo: string;
//   reviews: Review[];
// }

// // ✅ THE EXPORTED DUMMY DATA ARRAY
// export const dummyProducts: Product[] = [
//   {
//     id: 1,
//     name: 'Advanced Pet Health Monitor',
//     price: 199.99,
//     rating: 4.8,
//     reviewsCount: 152,
//     stockStatus: 'In Stock',
//     category: 'Health',
//     fitForAnimal: 'Dogs & Cats',
//     photo: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&q=80&w=400',
//     shortDescription: 'Track vital signs and get real-time health alerts for your pet.',
//     longDescription: 'Our Advanced Pet Health Monitor is a state-of-the-art wearable that tracks heart rate, respiration, and activity, syncing to your smartphone. Set custom alerts and share data with your veterinarian.',
//     specifications: { 'Battery Life': '7 days', 'Connectivity': 'Bluetooth 5.0', 'Water Resistance': 'IP67' },
//     deliveryInfo: 'Ships within 24 hours. Standard delivery 3-5 business days.',
//     returnsInfo: '30-day money-back guarantee. No questions asked.',
//     reviews: [
//       { id: 101, author: 'Dr. Emily Carter', rating: 5, comment: 'Invaluable for monitoring post-op patients.', date: '2023-10-15'},
//       { id: 102, author: 'John S.', rating: 4, comment: 'Great peace of mind for my senior dog.', date: '2023-09-22'},
//     ]
//   },
//   {
//     id: 2,
//     name: 'Automatic Smart Feeder',
//     price: 89.50,
//     rating: 4.5,
//     reviewsCount: 210,
//     stockStatus: 'In Stock',
//     category: 'Feeding',
//     fitForAnimal: 'Cats & Small Dogs',
//     photo: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?ixlib=rb-4.0.3&q=80&w=400',
//     shortDescription: 'Schedule and manage your pet’s meals from anywhere.',
//     longDescription: 'The Automatic Smart Feeder allows you to schedule portion-controlled meals for your pet. Features a backup battery and a voice recorder to call your pet for meals.',
//     specifications: { 'Capacity': '4L', 'Power': 'DC Adapter + Batteries', 'App Control': 'Yes' },
//     deliveryInfo: 'Standard delivery 3-5 business days.',
//     returnsInfo: 'Easy returns within 30 days.',
//     reviews: [
//       { id: 201, author: 'Sarah K.', rating: 5, comment: 'Lifesaver for my busy work schedule!', date: '2023-11-01'},
//     ]
//   },
//   {
//     id: 3,
//     name: 'Eco-Friendly Grooming Kit',
//     price: 49.99,
//     rating: 4.2,
//     reviewsCount: 98,
//     stockStatus: 'Low Stock',
//     category: 'Grooming',
//     fitForAnimal: 'All Pets',
//     photo: 'https://images.unsplash.com/photo-1597626133663-53df9633b798?ixlib=rb-4.0.3&q=80&w=400',
//     shortDescription: 'A complete set of sustainable, all-natural grooming tools.',
//     longDescription: 'This kit includes a bamboo brush, organic shampoo, paw balm, and nail clippers, all made from sustainable and pet-safe materials.',
//     specifications: { 'Included': 'Brush, Shampoo, Balm, Clippers', 'Materials': 'Bamboo, Organic' },
//     deliveryInfo: 'Ships in 1-2 business days.',
//     returnsInfo: '30-day return policy on unopened products.',
//     reviews: []
//   },
//   {
//     id: 6,
//     name: 'Durable Chew Toy Set (3-Pack)',
//     price: 24.99,
//     rating: 4.4,
//     reviewsCount: 450,
//     stockStatus: 'Out of Stock',
//     category: 'Toys',
//     fitForAnimal: 'Dogs',
//     photo: 'https://images.unsplash.com/photo-1615751072497-5f5169225a16?ixlib=rb-4.0.3&q=80&w=400',
//     shortDescription: 'A set of three virtually indestructible chew toys for aggressive chewers.',
//     longDescription: 'This set is made from non-toxic, ultra-durable rubber designed to withstand even the most powerful jaws. Each toy has a unique texture to promote dental health.',
//     specifications: { 'Pack Size': '3 Toys', 'Material': 'Natural Rubber', 'For': 'Medium to Large Breeds' },
//     deliveryInfo: 'Currently out of stock. Sign up for notifications.',
//     returnsInfo: 'Lifetime replacement guarantee if destroyed.',
//     reviews: []
//   }
// ];
>>>>>>> main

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
>>>>>>>>> Temporary merge branch 2

export type Role = 'cashier' | 'admin';

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: Role;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  costPrice: number; // Added: Cost of unit (راس مال)
  stock: number;
  image?: string;
  createdAt: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Sale {
  id: string;
  items: CartItem[];
  total: number;
  paidAmount: number; // Added: For tracking cash paid vs total (تم الدفع نقدي)
  debt: number; // Added: For tracking unpaid amount (لم يتم الدفع)
  cashierId: string;
  cashierName: string;
  createdAt: number;
  paymentMethod: 'cash' | 'card' | 'debt'; // Added 'debt'
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

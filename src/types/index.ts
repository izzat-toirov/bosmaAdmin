export interface User {
  id: number;
  fullName: string;
  email: string;
  phoneNumber?: string;
  role: string;
  isActive: boolean;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  category: Category; // Use the Category type
  frontImage?: string | File;
  backImage?: string | File;
  variants: Variant[];
}

export interface Variant {
  id?: number;
  name: string;
  price: number;
  stock: number;
  size?: string;
  color?: string;
}

export interface Order {
  id: number;
  userId: number;
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  totalAmount: number;
  createdAt: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    fullName: string;
    email: string;
    role: string;
  };
}

export interface NewProduct {
  name: string;
  description: string;
  category: Category; // Use the Category type
  frontImage?: string | File;
  backImage?: string | File;
  variants: Omit<Variant, 'id'>[];
}

// Define possible categories for products
export type Category =
  | 'Electronics'
  | 'Clothing'
  | 'Home & Garden'
  | 'Beauty'
  | 'Sports'
  | 'Books'
  | 'Toys'
  | 'Health'
  | 'Automotive'
  | 'Hoodie'
  | 'Other';

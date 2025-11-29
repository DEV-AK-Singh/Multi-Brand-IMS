export interface Brand {
  id: string;
  name: string;
  email: string;
  logo?: string;
}

export interface Product {
  id: string;
  brandId: string;
  sku: string;
  name: string;
  category: string;
  size: string[];
  color: string[];
  price: number;
  stock: number;
  minStock: number;
  images: string[];
  description?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  color: string;
  size: string;
}

export interface User {
  email: string;
  role: 'admin' | 'brand_manager';
  brandId?: string;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
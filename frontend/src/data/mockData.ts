import type { Brand, Product } from '../types';

export const mockBrands: Brand[] = [
  { id: '1', name: 'Nike', email: 'nike@example.com' },
  { id: '2', name: 'Adidas', email: 'adidas@example.com' },
  { id: '3', name: 'Zara', email: 'zara@example.com' }
];

export const mockProducts: Product[] = [
  {
    id: '1',
    brandId: '1',
    sku: 'NK-AM-001',
    name: 'Air Max 90',
    category: 'Shoes',
    size: ['6', '7', '8', '9', '10', '11', '12'],
    color: ['White', 'Black', 'Red'],
    price: 120,
    stock: 50,
    minStock: 10,
    images: ['🔵'],
    description: 'Classic air max design'
  },
  {
    id: '2',
    brandId: '1',
    sku: 'NK-T-001',
    name: 'Sport T-Shirt',
    category: 'Apparel',
    size: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    color: ['White', 'Black', 'Blue', 'Red'],
    price: 35,
    stock: 120,
    minStock: 20,
    images: ['👕'],
    description: 'Comfortable sport tee'
  },
  {
    id: '3',
    brandId: '2',
    sku: 'AD-UB-001',
    name: 'Ultraboost 22',
    category: 'Shoes',
    size: ['6', '7', '8', '9', '10', '11', '12'],
    color: ['Black', 'White', 'Grey'],
    price: 180,
    stock: 30,
    minStock: 5,
    images: ['🟪'],
    description: 'Premium boost technology'
  }
];
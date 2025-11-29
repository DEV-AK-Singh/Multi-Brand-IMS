import React from 'react';
import { Package, EyeOff, ShoppingCart, X } from 'lucide-react';
import type { Product } from '../../types';

interface StatsCardsProps {
  products: Product[];
}

export const StatsCards: React.FC<StatsCardsProps> = ({ products }) => {
  const stats = {
    totalProducts: products.length,
    lowStock: products.filter(p => p.stock > 0 && p.stock <= p.minStock).length,
    totalStockValue: products.reduce((sum, p) => sum + (p.price * p.stock), 0),
    outOfStock: products.filter(p => p.stock === 0).length,
  };

  const cards = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'blue',
      bgColor: 'bg-blue-100 dark:bg-blue-900',
      textColor: 'text-blue-600 dark:text-blue-400'
    },
    {
      title: 'Low Stock',
      value: stats.lowStock,
      icon: EyeOff,
      color: 'red',
      bgColor: 'bg-red-100 dark:bg-red-900',
      textColor: 'text-red-600 dark:text-red-400'
    },
    {
      title: 'Stock Value',
      value: `$${stats.totalStockValue.toLocaleString()}`,
      icon: ShoppingCart,
      color: 'green',
      bgColor: 'bg-green-100 dark:bg-green-900',
      textColor: 'text-green-600 dark:text-green-400'
    },
    {
      title: 'Out of Stock',
      value: stats.outOfStock,
      icon: X,
      color: 'orange',
      bgColor: 'bg-orange-100 dark:bg-orange-900',
      textColor: 'text-orange-600 dark:text-orange-400'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card) => (
        <div key={card.title} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className={`p-2 ${card.bgColor} rounded`}>
              <card.icon className={card.textColor} size={24} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{card.title}</p>
              <p className="text-2xl font-bold dark:text-white">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
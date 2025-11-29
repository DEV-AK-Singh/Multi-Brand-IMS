import React from 'react';
import { Check, Trash2, ShoppingCart, Plus, Minus } from 'lucide-react';
import type { CartItem } from '../../types';

interface CartProps {
  items: CartItem[];
  onCheckout: () => void;
  onRemove: (productId: string) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
}

export const Cart: React.FC<CartProps> = ({ 
  items, 
  onCheckout, 
  onRemove, 
  onUpdateQuantity 
}) => {
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 p-8 text-center">
        <ShoppingCart size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Cart Empty
        </h3>
        <p className="text-gray-600 dark:text-gray-300 text-sm">
          Scan products or enter SKUs to add items to cart
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600">
      {/* Cart Header */}
      <div className="p-4 border-b border-gray-300 dark:border-gray-600">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <ShoppingCart size={20} />
            Shopping Cart
          </h3>
          <span className="bg-black text-white px-2 py-1 rounded text-sm">
            {items.length} item{items.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Cart Items */}
      <div className="max-h-96 overflow-y-auto">
        {items.map((item) => (
          <div 
            key={`${item.product.id}-${item.color}-${item.size}`}
            className="p-4 border-b border-gray-200 dark:border-gray-600 last:border-b-0"
          >
            <div className="flex gap-3">
              {/* Product Image/Icon */}
              <div className="flex-shrink-0 w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center text-lg">
                {item.product.images[0] || '📦'}
              </div>

              {/* Product Details */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                    {item.product.name}
                  </h4>
                  <button
                    onClick={() => onRemove(item.product.id)}
                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 flex-shrink-0 ml-2"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                
                <p className="text-xs text-gray-600 dark:text-gray-300 font-mono mb-2">
                  {item.product.sku}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {item.size} • {item.color}
                  </div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">
                    ${item.product.price}
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onUpdateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                      className="w-6 h-6 bg-gray-200 dark:bg-gray-600 rounded flex items-center justify-center hover:bg-gray-300 dark:hover:bg-gray-500"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-sm font-medium text-gray-900 dark:text-white min-w-8 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                      className="w-6 h-6 bg-gray-200 dark:bg-gray-600 rounded flex items-center justify-center hover:bg-gray-300 dark:hover:bg-gray-500"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Footer */}
      <div className="p-4 border-t border-gray-300 dark:border-gray-600">
        {/* Subtotal */}
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm text-gray-600 dark:text-gray-300">Subtotal</span>
          <span className="text-lg font-semibold text-gray-900 dark:text-white">
            ${total.toFixed(2)}
          </span>
        </div>

        {/* Tax (example) */}
        <div className="flex justify-between items-center mb-3 text-sm text-gray-600 dark:text-gray-300">
          <span>Tax (10%)</span>
          <span>${(total * 0.1).toFixed(2)}</span>
        </div>

        {/* Total */}
        <div className="flex justify-between items-center mb-4 pt-3 border-t border-gray-200 dark:border-gray-500">
          <span className="font-semibold text-gray-900 dark:text-white">Total</span>
          <span className="text-xl font-bold text-gray-900 dark:text-white">
            ${(total * 1.1).toFixed(2)}
          </span>
        </div>

        {/* Checkout Button */}
        <button
          onClick={onCheckout}
          className="w-full flex items-center justify-center gap-2 py-3 bg-black text-white rounded hover:bg-gray-800 font-semibold"
        >
          <Check size={18} />
          Process Checkout
        </button>

        {/* Additional Info */}
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-3">
          {items.reduce((sum, item) => sum + item.quantity, 0)} total units
        </p>
      </div>
    </div>
  );
};
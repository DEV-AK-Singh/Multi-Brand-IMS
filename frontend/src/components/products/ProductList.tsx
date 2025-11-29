import React, { useState } from 'react';
import { Search, Edit2, Trash2, Filter, QrCode } from 'lucide-react';
import type { Product, Brand } from '../../types';

interface ProductListProps {
  products: Product[];
  brands: Brand[];
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  onSelect: (productId: string) => void;
  onSelectAll: (productIds: string[]) => void;
  selectedProducts: Set<string>;
  currentBrandId: string;
  userRole: string;
}

export const ProductList: React.FC<ProductListProps> = ({
  products,
  brands,
  onEdit,
  onDelete,
  onSelect,
  onSelectAll,
  selectedProducts,
  currentBrandId,
  userRole
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  // Filter products based on search, category, and stock filters
  const filteredProducts = products.filter((p) => {
    const matchesBrand = userRole === 'admin' || p.brandId === currentBrandId;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                         p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
    
    let matchesStock = true;
    if (stockFilter === 'low') {
      matchesStock = p.stock <= p.minStock && p.stock > 0;
    } else if (stockFilter === 'out') {
      matchesStock = p.stock === 0;
    } else if (stockFilter === 'healthy') {
      matchesStock = p.stock > p.minStock;
    }
    
    return matchesBrand && matchesSearch && matchesCategory && matchesStock;
  });

  const getBrandName = (brandId: string) => {
    return brands.find(b => b.id === brandId)?.name || 'Unknown';
  };

  const getStockColor = (stock: number, minStock: number) => {
    if (stock === 0) return 'bg-red-100 text-red-800 border border-red-200';
    if (stock <= minStock) return 'bg-orange-100 text-orange-800 border border-orange-200';
    if (stock <= minStock * 2) return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
    return 'bg-green-100 text-green-800 border border-green-200';
  };

  const getStockStatus = (stock: number, minStock: number) => {
    if (stock === 0) return 'Out of Stock';
    if (stock <= minStock) return 'Low Stock';
    if (stock <= minStock * 2) return 'Medium Stock';
    return 'In Stock';
  };

  // Get unique categories for filter
  const categories = ['all', ...new Set(products.map(p => p.category))];

  return (
    <div className="space-y-4">
      {/* Search and Filter Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 p-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search by product name or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 dark:text-white text-sm"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 dark:text-white text-sm"
            >
              <option value="all">All Categories</option>
              {categories.filter(cat => cat !== 'all').map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Stock Filter */}
          <div>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 dark:text-white text-sm"
            >
              <option value="all">All Stock</option>
              <option value="healthy">Healthy Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      {/* Selection Info Bar */}
      {selectedProducts.size > 0 && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 dark:bg-blue-800 rounded-full p-2">
                <QrCode size={16} className="text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="font-semibold text-blue-900 dark:text-blue-100 text-sm">
                  {selectedProducts.size} product{selectedProducts.size !== 1 ? 's' : ''} selected
                </p>
                <p className="text-blue-700 dark:text-blue-300 text-xs">
                  Ready for bulk QR code generation
                </p>
              </div>
            </div>
            <button
              onClick={() => onSelectAll(filteredProducts.map(p => p.id))}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 text-sm font-medium"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden">
        {/* Table Header */}
        <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 border-b border-gray-300 dark:border-gray-600">
          <div className="flex items-center gap-4">
            <input
              type="checkbox"
              checked={selectedProducts.size === filteredProducts.length && filteredProducts.length > 0}
              onChange={() => onSelectAll(filteredProducts.map(p => p.id))}
              className="w-4 h-4 rounded border-gray-300 dark:border-gray-600"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Select All
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
            </span>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="w-12 px-4 py-3 text-left"></th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Product
                </th>
                {userRole === 'admin' && (
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Brand
                  </th>
                )}
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
              {filteredProducts.map((product) => (
                <tr 
                  key={product.id} 
                  className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  {/* Checkbox */}
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedProducts.has(product.id)}
                      onChange={() => onSelect(product.id)}
                      className="w-4 h-4 rounded border-gray-300 dark:border-gray-600"
                    />
                  </td>

                  {/* Product Info */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 dark:bg-gray-600 rounded flex items-center justify-center text-sm">
                        {product.images[0] || '📦'}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white text-sm">
                          {product.name}
                        </div>
                        <div className="text-gray-500 dark:text-gray-400 font-mono text-xs">
                          {product.sku}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Brand (Admin only) */}
                  {userRole === 'admin' && (
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300">
                        {getBrandName(product.brandId)}
                      </span>
                    </td>
                  )}

                  {/* Category */}
                  <td className="px-4 py-3">
                    <span className="text-gray-700 dark:text-gray-300 text-sm capitalize">
                      {product.category}
                    </span>
                  </td>

                  {/* Price */}
                  <td className="px-4 py-3">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      ${product.price}
                    </span>
                  </td>

                  {/* Stock */}
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-gray-700 dark:text-gray-300 text-sm">
                        {product.stock} units
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        Min: {product.minStock}
                      </span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStockColor(product.stock, product.minStock)}`}>
                      {getStockStatus(product.stock, product.minStock)}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onEdit(product)}
                        className="p-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                        title="Edit product"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => onDelete(product.id)}
                        className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                        title="Delete product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <Filter size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No products found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm max-w-md mx-auto">
              {search || categoryFilter !== 'all' || stockFilter !== 'all' 
                ? 'Try adjusting your search or filters to find what you\'re looking for.'
                : 'No products available. Add your first product to get started.'
              }
            </p>
          </div>
        )}
      </div>

      {/* Mobile View - Cards */}
      <div className="lg:hidden space-y-3">
        {filteredProducts.map((product) => (
          <div 
            key={product.id}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 p-4"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selectedProducts.has(product.id)}
                  onChange={() => onSelect(product.id)}
                  className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 mt-1"
                />
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-600 rounded flex items-center justify-center">
                  {product.images[0] || '📦'}
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => onEdit(product)}
                  className="p-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => onDelete(product.id)}
                  className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                  {product.name}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 font-mono text-xs">
                  {product.sku}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Category</span>
                  <p className="text-gray-700 dark:text-gray-300 capitalize">{product.category}</p>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Price</span>
                  <p className="font-semibold text-gray-900 dark:text-white">${product.price}</p>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-600">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStockColor(product.stock, product.minStock)}`}>
                  {getStockStatus(product.stock, product.minStock)}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {product.stock} units
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
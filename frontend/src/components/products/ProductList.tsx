import React, { useState } from 'react';
import { Search, Edit2, Trash2 } from 'lucide-react';
import type { Product, Brand } from '../../types';

interface ProductListProps {
  products: Product[];
  brands: Brand[];
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  currentBrandId: string;
  userRole: string;
}

export const ProductList: React.FC<ProductListProps> = ({
  products,
  onEdit,
  onDelete,
  currentBrandId,
  userRole
}) => {
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filteredProducts = products.filter((p) => {
    const matchesBrand = userRole === 'admin' || p.brandId === currentBrandId;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                         p.sku.toLowerCase().includes(search.toLowerCase());
    return matchesBrand && matchesSearch;
  });

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredProducts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredProducts.map(p => p.id)));
    }
  };

  const getStockColor = (stock: number, minStock: number) => {
    if (stock === 0) return 'bg-red-100 text-red-800';
    if (stock <= minStock) return 'bg-orange-100 text-orange-800';
    if (stock <= minStock * 2) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or SKU"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 p-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
              <th className="p-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedIds.size === filteredProducts.length && filteredProducts.length > 0}
                  onChange={toggleSelectAll}
                  className="w-4 h-4"
                />
              </th>
              <th className="p-3 text-left dark:text-white">SKU</th>
              <th className="p-3 text-left dark:text-white">Name</th>
              <th className="p-3 text-left dark:text-white">Category</th>
              <th className="p-3 text-left dark:text-white">Price</th>
              <th className="p-3 text-left dark:text-white">Stock</th>
              <th className="p-3 text-left dark:text-white">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product.id} className="border-b dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(product.id)}
                    onChange={() => toggleSelect(product.id)}
                    className="w-4 h-4"
                  />
                </td>
                <td className="p-3 font-mono text-xs dark:text-white">{product.sku}</td>
                <td className="p-3 dark:text-white">{product.name}</td>
                <td className="p-3 dark:text-white">{product.category}</td>
                <td className="p-3 dark:text-white">${product.price}</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStockColor(product.stock, product.minStock)}`}>
                    {product.stock} units
                  </span>
                </td>
                <td className="p-3 flex gap-2">
                  <button 
                    onClick={() => onEdit(product)} 
                    className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => onDelete(product.id)} 
                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedIds.size > 0 && (
        <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded flex justify-between items-center">
          <span className="dark:text-white">{selectedIds.size} products selected</span>
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Generate QR Codes
          </button>
        </div>
      )}
    </div>
  );
};
import React, { useState } from 'react';
import type { Product } from '../../types';

interface ProductFormProps {
  product?: Product;
  brandId: string;
  onSave: (product: Product) => void;
  onClose: () => void;
}

export const ProductForm: React.FC<ProductFormProps> = ({ product, brandId, onSave, onClose }) => {
  const [formData, setFormData] = useState<Product>(
    product || {
      id: Date.now().toString(),
      brandId,
      sku: '',
      name: '',
      category: 'Apparel',
      size: [],
      color: [],
      price: 0,
      stock: 0,
      minStock: 0,
      images: [],
      description: ''
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const updateArrayField = (field: 'size' | 'color', index: number, value: string) => {
    const arr = [...formData[field]];
    arr[index] = value;
    setFormData({ ...formData, [field]: arr });
  };

  const addArrayField = (field: 'size' | 'color') => {
    setFormData({ ...formData, [field]: [...formData[field], ''] });
  };

  const removeArrayField = (field: 'size' | 'color', index: number) => {
    setFormData({ ...formData, [field]: formData[field].filter((_, i) => i !== index) });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-white">SKU</label>
          <input
            type="text"
            placeholder="SKU"
            value={formData.sku}
            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
            className="w-full p-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-white">Product Name</label>
          <input
            type="text"
            placeholder="Product Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full p-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 dark:text-white">Description</label>
        <textarea
          placeholder="Description"
          value={formData.description || ''}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full p-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-white">Price ($)</label>
          <input
            type="number"
            placeholder="Price"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
            className="w-full p-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
            required
            min="0"
            step="0.01"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-white">Stock</label>
          <input
            type="number"
            placeholder="Stock"
            value={formData.stock}
            onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
            className="w-full p-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
            required
            min="0"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-white">Min Stock</label>
          <input
            type="number"
            placeholder="Min Stock"
            value={formData.minStock}
            onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) })}
            className="w-full p-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
            required
            min="0"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2 dark:text-white">Sizes</label>
        {formData.size.map((size, index) => (
          <div key={index} className="flex gap-2 mb-2">
            <input
              type="text"
              value={size}
              onChange={(e) => updateArrayField('size', index, e.target.value)}
              placeholder="Enter size"
              className="flex-1 p-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
            />
            <button
              type="button"
              onClick={() => removeArrayField('size', index)}
              className="px-3 bg-red-500 text-white rounded hover:bg-red-600"
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayField('size')}
          className="text-blue-600 text-sm hover:text-blue-800"
        >
          + Add Size
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2 dark:text-white">Colors</label>
        {formData.color.map((color, index) => (
          <div key={index} className="flex gap-2 mb-2">
            <input
              type="text"
              value={color}
              onChange={(e) => updateArrayField('color', index, e.target.value)}
              placeholder="Enter color"
              className="flex-1 p-2 border rounded bg-white dark:bg-gray-700 dark:text-white"
            />
            <button
              type="button"
              onClick={() => removeArrayField('color', index)}
              className="px-3 bg-red-500 text-white rounded hover:bg-red-600"
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayField('color')}
          className="text-blue-600 text-sm hover:text-blue-800"
        >
          + Add Color
        </button>
      </div>

      <div className="flex gap-2 pt-4">
        <button type="submit" className="flex-1 bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
          Save Product
        </button>
        <button type="button" onClick={onClose} className="flex-1 bg-gray-300 text-black p-2 rounded hover:bg-gray-400 dark:bg-gray-600 dark:text-white">
          Cancel
        </button>
      </div>
    </form>
  );
};
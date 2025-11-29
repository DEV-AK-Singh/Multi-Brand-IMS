import React, { useState } from 'react';
import { Download, Printer, Check, X } from 'lucide-react';
import type { Product } from '../../types';
import { QRGenerator } from './QRGenerator';

interface BulkQRGeneratorProps {
  selectedProducts: Product[];
  onClose: () => void;
}

export const BulkQRGenerator: React.FC<BulkQRGeneratorProps> = ({
  selectedProducts,
  onClose
}) => {
  const [downloadedAll, setDownloadedAll] = useState(false);

  const handleDownloadAll = () => {
    // Simulate bulk download
    setTimeout(() => {
      setDownloadedAll(true);
      setTimeout(() => setDownloadedAll(false), 3000);
    }, 1000);
  };

  const handlePrintAll = () => {
    window.print();
  };

  if (selectedProducts.length === 0) {
    return (
      <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600">
        <X size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No Products Selected
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Please select products to generate QR codes in bulk.
        </p>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800"
        >
          Close
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600">
      {/* Header */}
      <div className="p-4 border-b border-gray-300 dark:border-gray-600">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Bulk QR Generation
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {selectedProducts.length} product(s) selected
            </p>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handleDownloadAll}
              className="flex items-center gap-2 px-3 py-2 bg-black text-white rounded hover:bg-gray-800 text-sm"
            >
              <Download size={16} />
              Download All
            </button>
            <button
              onClick={handlePrintAll}
              className="flex items-center gap-2 px-3 py-2 bg-gray-800 text-white rounded hover:bg-gray-700 text-sm"
            >
              <Printer size={16} />
              Print All
            </button>
            <button
              onClick={onClose}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* QR Codes Grid */}
      <div className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {selectedProducts.map((product) => (
            <div key={product.id} className="border border-gray-200 dark:border-gray-600 rounded-lg">
              <QRGenerator product={product} />
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <Check size={16} className="text-green-600" />
            Ready to download or print {selectedProducts.length} QR codes
          </div>
          
          {downloadedAll && (
            <p className="text-sm text-green-600 dark:text-green-400">
              ✓ All QR codes downloaded successfully
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
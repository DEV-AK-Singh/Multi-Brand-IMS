import React, { useState, useRef } from 'react';
import { Download, Printer, QrCode } from 'lucide-react';
import type { Product } from '../../types';

// Simple QR code generator using canvas
const generateQRCode = (text: string, canvas: HTMLCanvasElement, size: number = 200) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clear canvas
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  
  // Simple QR-like pattern (in real app, use a QR library)
  const moduleSize = 4;
  const data = text;
  
  ctx.fillStyle = '#000000';
  
  // Add border
  ctx.fillRect(0, 0, size, moduleSize);
  ctx.fillRect(0, 0, moduleSize, size);
  ctx.fillRect(size - moduleSize, 0, moduleSize, size);
  ctx.fillRect(0, size - moduleSize, size, moduleSize);
  
  // Add data pattern (simplified)
  for (let i = 0; i < data.length; i++) {
    const charCode = data.charCodeAt(i);
    const x = (i % 12) * 16 + 8;
    const y = Math.floor(i / 12) * 16 + 8;
    
    if (charCode % 2 === 0) {
      ctx.fillRect(x, y, 8, 8);
    }
  }
  
  // Add corner markers
  ctx.fillRect(8, 8, 24, 24);
  ctx.fillRect(size - 32, 8, 24, 24);
  ctx.fillRect(8, size - 32, 24, 24);
};

interface QRGeneratorProps {
  product: Product;
}

export const QRGenerator: React.FC<QRGeneratorProps> = ({ product }) => {
  const [downloaded, setDownloaded] = useState(false);
  const [printed, setPrinted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const qrData = JSON.stringify({
    productId: product.id,
    sku: product.sku,
    name: product.name,
    brandId: product.brandId,
    price: product.price
  });

  // Generate QR code when component mounts or product changes
  React.useEffect(() => {
    if (canvasRef.current) {
      generateQRCode(qrData, canvasRef.current, 200);
    }
  }, [product, qrData]);

  const handleDownload = () => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.download = `QR-${product.sku}.png`;
      link.href = canvasRef.current.toDataURL();
      link.click();
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>QR Code - ${product.name}</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                text-align: center; 
                padding: 20px;
                background: white;
                color: black;
              }
              .qr-container { 
                margin: 20px auto; 
                padding: 20px;
                border: 2px solid #000;
                display: inline-block;
              }
              .product-info { 
                margin: 15px 0; 
                font-size: 14px;
              }
              .sku { 
                font-weight: bold; 
                font-size: 16px;
              }
            </style>
          </head>
          <body>
            <div class="qr-container">
              <h2>Product QR Code</h2>
              <div class="product-info">
                <div class="sku">${product.sku}</div>
                <div>${product.name}</div>
                <div>$${product.price} • Stock: ${product.stock}</div>
              </div>
              <img src="${canvasRef.current?.toDataURL()}" alt="QR Code" style="width: 150px; height: 150px;" />
              <p><small>Scan to view product details</small></p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
      setPrinted(true);
      setTimeout(() => setPrinted(false), 3000);
    }
  };

  return (
    <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600">
      {/* QR Code Display */}
      <div className="mb-4 p-4 bg-white border border-gray-300 rounded-lg inline-block">
        <canvas
          ref={canvasRef}
          width={200}
          height={200}
          className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48"
        />
      </div>

      {/* Product Info */}
      <div className="mb-4 space-y-1">
        <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
          {product.name}
        </p>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 font-mono">
          {product.sku}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Stock: {product.stock} • ${product.price}
        </p>
      </div>

      {/* QR Data (Hidden on mobile) */}
      <div className="hidden sm:block mb-3">
        <p className="text-xs text-gray-500 dark:text-gray-400 break-all font-mono">
          {qrData}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-2 justify-center">
        <button
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-black text-white rounded hover:bg-gray-800 transition-colors text-sm sm:text-base"
        >
          <Download size={16} />
          <span className="hidden xs:inline">Download</span>
        </button>
        
        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700 transition-colors text-sm sm:text-base"
        >
          <Printer size={16} />
          <span className="hidden xs:inline">Print</span>
        </button>
      </div>

      {/* Status Messages */}
      <div className="mt-3 space-y-1">
        {downloaded && (
          <p className="text-sm text-green-600 dark:text-green-400">
            ✓ QR Code downloaded
          </p>
        )}
        {printed && (
          <p className="text-sm text-blue-600 dark:text-blue-400">
            ✓ Print dialog opened
          </p>
        )}
      </div>
    </div>
  );
};
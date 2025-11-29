import React, { useState, useRef, useEffect } from 'react';
import { Camera, Scan, X, Check, RotateCcw } from 'lucide-react';
import type { Product } from '../../types';

// Mock QR code database
const mockQRDatabase: { [key: string]: Product } = {
  'product_1': {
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
  'product_2': {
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
  }
};

interface ScannerComponentProps {
  onScan: (product: Product) => void;
  products: Product[];
}

export const ScannerComponent: React.FC<ScannerComponentProps> = ({ onScan, products }) => {
  const [scanMode, setScanMode] = useState<'camera' | 'manual'>('manual');
  const [scannedCode, setScannedCode] = useState('');
  const [lastScanned, setLastScanned] = useState<Product | null>(null);
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Mock camera simulation
  const startCamera = async () => {
    setCameraError('');
    setScanMode('camera');
    setScanning(true);
    
    // Simulate camera startup
    setTimeout(() => {
      if (videoRef.current) {
        // In a real app, this would be actual camera stream
        videoRef.current.style.background = '#000';
      }
    }, 1000);
  };

  const stopCamera = () => {
    setScanMode('manual');
    setScanning(false);
    setCameraError('');
  };

  const simulateQRScan = () => {
    if (scanning) {
      const productKeys = Object.keys(mockQRDatabase);
      const randomKey = productKeys[Math.floor(Math.random() * productKeys.length)];
      const product = mockQRDatabase[randomKey];
      
      setLastScanned(product);
      onScan(product);
      setScannedCode(JSON.stringify({
        productId: product.id,
        sku: product.sku,
        name: product.name
      }));
      
      // Auto-stop camera after successful scan
      setTimeout(stopCamera, 2000);
    }
  };

  const handleManualScan = () => {
    if (!scannedCode.trim()) {
      setCameraError('Please enter a product SKU or scan code');
      return;
    }

    try {
      // Try to parse as JSON first (QR code data)
      let productData;
      try {
        productData = JSON.parse(scannedCode);
      } catch {
        // If not JSON, treat as SKU
        const product = products.find(p => p.sku === scannedCode);
        if (product) {
          setLastScanned(product);
          onScan(product);
          setCameraError('');
          return;
        } else {
          setCameraError('Product not found. Please check the SKU or scan code.');
          return;
        }
      }

      // Find product by ID from QR data
      const product = products.find(p => p.id === productData.productId);
      if (product) {
        setLastScanned(product);
        onScan(product);
        setCameraError('');
      } else {
        setCameraError('Product not found in database.');
      }
    } catch (error) {
      setCameraError('Invalid scan code format.');
    }
  };

  const resetScanner = () => {
    setScannedCode('');
    setLastScanned(null);
    setCameraError('');
    setScanning(false);
    setScanMode('manual');
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 p-4">
      {/* Scanner Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Scan size={20} />
          Product Scanner
        </h3>
        <div className="flex gap-2">
          {scanMode === 'camera' ? (
            <button
              onClick={stopCamera}
              className="flex items-center gap-2 px-3 py-1 bg-red-600 text-white rounded text-sm"
            >
              <X size={16} />
              Stop
            </button>
          ) : (
            <button
              onClick={startCamera}
              className="flex items-center gap-2 px-3 py-1 bg-black text-white rounded text-sm"
            >
              <Camera size={16} />
              Camera
            </button>
          )}
          <button
            onClick={resetScanner}
            className="flex items-center gap-2 px-3 py-1 bg-gray-600 text-white rounded text-sm"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </div>

      {/* Camera View */}
      {scanMode === 'camera' && (
        <div className="mb-4">
          <div className="relative bg-black rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              className="w-full h-48 sm:h-64 object-cover"
              style={{ background: '#1a1a1a' }}
            />
            {scanning && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="border-2 border-white border-dashed w-48 h-48 rounded-lg animate-pulse" />
              </div>
            )}
          </div>
          
          <div className="mt-3 text-center">
            <button
              onClick={simulateQRScan}
              disabled={!scanning}
              className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {scanning ? 'Simulate Scan' : 'Starting Camera...'}
            </button>
          </div>
        </div>
      )}

      {/* Manual Input */}
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {scanMode === 'camera' ? 'Scan Result' : 'Enter SKU or Scan Code'}
          </label>
          <textarea
            value={scannedCode}
            onChange={(e) => setScannedCode(e.target.value)}
            placeholder={
              scanMode === 'camera' 
                ? 'Scan result will appear here...' 
                : 'Paste QR code data or enter product SKU'
            }
            rows={3}
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none text-sm"
            disabled={scanMode === 'camera'}
          />
        </div>

        {scanMode === 'manual' && (
          <button
            onClick={handleManualScan}
            className="w-full flex items-center justify-center gap-2 py-3 bg-black text-white rounded hover:bg-gray-800"
          >
            <Check size={18} />
            Verify & Add to Cart
          </button>
        )}

        {/* Error Message */}
        {cameraError && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded">
            <p className="text-red-700 dark:text-red-400 text-sm">{cameraError}</p>
          </div>
        )}

        {/* Last Scanned Product */}
        {lastScanned && (
          <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded">
            <div className="flex items-center gap-2 mb-2">
              <Check size={16} className="text-green-600 dark:text-green-400" />
              <span className="text-green-700 dark:text-green-400 font-semibold text-sm">
                Product Scanned Successfully!
              </span>
            </div>
            <p className="text-green-600 dark:text-green-300 text-sm">
              {lastScanned.name} ({lastScanned.sku}) added to cart
            </p>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600">
        <h4 className="font-medium text-gray-900 dark:text-white text-sm mb-2">
          How to scan:
        </h4>
        <ul className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
          <li>• Use camera mode for QR code scanning</li>
          <li>• Or manually enter product SKU above</li>
          <li>• QR codes should contain product JSON data</li>
        </ul>
      </div>
    </div>
  );
};
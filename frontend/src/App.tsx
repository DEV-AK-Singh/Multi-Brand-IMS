import React, { useState, useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Modal } from './components/ui/Modal';
import { Notification } from './components/ui/Notification';
import { ProductList } from './components/products/ProductList';
import { ProductForm } from './components/products/ProductForm';
import { QRGenerator } from './components/qr/QRGenerator';
import { ScannerComponent } from './components/scanner/ScannerComponent';
import { Cart } from './components/scanner/Cart';
import { StatsCards } from './components/dashboard/StatsCards';
import { BulkQRGenerator } from './components/qr/BulkQRGenerator';
import { useLocalStorage } from './hooks/useLocalStorage';
import { mockBrands, mockProducts } from './data/mockData';
import type { Brand, Product, CartItem, User, Notification as NotificationType } from './types';
import { InstallPrompt } from './components/pwa/InstallPrompt';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';

const App: React.FC = () => {
  // State management
  const [darkMode, setDarkMode] = useLocalStorage('darkMode', false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const [user] = useLocalStorage<User>('user', { 
    email: 'admin@example.com', 
    role: 'admin' 
  });
  const [selectedBrand, setSelectedBrand] = useLocalStorage<Brand>('selectedBrand', mockBrands[0]);
  const [products, setProducts] = useLocalStorage<Product[]>('products', mockProducts);
  const [cart, setCart] = useLocalStorage<CartItem[]>('cart', []);
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  
  // Modal states
  const [showProductModal, setShowProductModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showBulkQRModal, setShowBulkQRModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [qrProduct, setQrProduct] = useState<Product | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());

  // Apply dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Close sidebar when view changes on mobile
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, [currentView]);

  // Close sidebar when clicking on overlay
  const handleOverlayClick = () => {
    setSidebarOpen(false);
  };

  // Notification helper
  const addNotification = (type: NotificationType['type'], message: string) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, type, message }]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Product management
  const handleSaveProduct = (product: Product) => {
    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === product.id ? product : p));
      addNotification('success', 'Product updated successfully');
    } else {
      setProducts(prev => [...prev, product]);
      addNotification('success', 'Product added successfully');
    }
    setShowProductModal(false);
    setEditingProduct(null);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowProductModal(true);
  };

  const handleDeleteProduct = (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts(prev => prev.filter(p => p.id !== id));
      // Remove from selected products if it was selected
      const newSelected = new Set(selectedProducts);
      newSelected.delete(id);
      setSelectedProducts(newSelected);
      addNotification('success', 'Product deleted successfully');
    }
  };

  const handleGenerateQR = (product: Product) => {
    setQrProduct(product);
    setShowQRModal(true);
  };

  // Product selection for bulk operations
  const handleProductSelect = (productId: string) => {
    const newSelected = new Set(selectedProducts);
    if (newSelected.has(productId)) {
      newSelected.delete(productId);
    } else {
      newSelected.add(productId);
    }
    setSelectedProducts(newSelected);
  };

  const handleSelectAll = (productIds: string[]) => {
    if (selectedProducts.size === productIds.length) {
      setSelectedProducts(new Set());
    } else {
      setSelectedProducts(new Set(productIds));
    }
  };

  const handleBulkQRGenerate = () => {
    if (selectedProducts.size === 0) {
      addNotification('error', 'Please select at least one product');
      return;
    }
    setShowBulkQRModal(true);
  };

  // Scanner and cart management
  const handleScan = (product: Product) => {
    const existingItem = cart.find(item => 
      item.product.id === product.id && 
      item.color === product.color[0] && 
      item.size === product.size[0]
    );
    
    if (existingItem) {
      setCart(prev => prev.map(item =>
        item.product.id === product.id 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      setCart(prev => [...prev, {
        product,
        quantity: 1,
        color: product.color[0],
        size: product.size[0]
      }]);
    }
    
    addNotification('success', `${product.name} added to cart`);
    
    if (currentView !== 'scanner') {
      setCurrentView('scanner');
    }
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
    addNotification('info', 'Product removed from cart');
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) {
      handleRemoveFromCart(productId);
      return;
    }
    
    setCart(prev => prev.map(item =>
      item.product.id === productId 
        ? { ...item, quantity } 
        : item
    ));
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      addNotification('error', 'Cart is empty');
      return;
    }

    // Update stock levels
    const updatedProducts = products.map(product => {
      const cartItem = cart.find(item => item.product.id === product.id);
      if (cartItem) {
        const newStock = product.stock - cartItem.quantity;
        if (newStock < 0) {
          addNotification('error', `Insufficient stock for ${product.name}`);
          return product;
        }
        return { ...product, stock: newStock };
      }
      return product;
    });

    setProducts(updatedProducts);
    
    // Send email notifications to brands
    const brandSales: { [brandId: string]: CartItem[] } = {};
    cart.forEach(item => {
      if (!brandSales[item.product.brandId]) {
        brandSales[item.product.brandId] = [];
      }
      brandSales[item.product.brandId].push(item);
    });

    Object.entries(brandSales).forEach(([brandId, items]) => {
      const brand = mockBrands.find(b => b.id === brandId);
      const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      addNotification('success', `Email sent to ${brand?.name}: Sale completed - $${total.toFixed(2)}`);
    });

    setCart([]);
    addNotification('success', 'Checkout completed successfully!');
  };

  // Filter products based on user role and selected brand
  const filteredProducts = products.filter(p => 
    user.role === 'admin' || p.brandId === selectedBrand.id
  );

  // Get selected product objects for bulk operations
  const selectedProductObjects = filteredProducts.filter(p => 
    selectedProducts.has(p.id)
  );

  // Render current view
  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
            <StatsCards products={filteredProducts} />
            
            {/* Recent Activity Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Recent Activity
              </h2>
              <div className="space-y-3">
                {cart.length > 0 && (
                  <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                    <span className="text-blue-700 dark:text-blue-300 text-sm">
                      Pending cart with {cart.length} items
                    </span>
                    <button
                      onClick={() => setCurrentView('scanner')}
                      className="text-blue-600 dark:text-blue-400 text-sm hover:underline"
                    >
                      View Cart
                    </button>
                  </div>
                )}
                {selectedProducts.size > 0 && (
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded">
                    <span className="text-green-700 dark:text-green-300 text-sm">
                      {selectedProducts.size} products selected for QR generation
                    </span>
                    <button
                      onClick={handleBulkQRGenerate}
                      className="text-green-600 dark:text-green-400 text-sm hover:underline"
                    >
                      Generate QR
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'products':
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Product Management</h1>
              <div className="flex gap-2">
                {selectedProducts.size > 0 && (
                  <button
                    onClick={handleBulkQRGenerate}
                    className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 text-sm"
                  >
                    Generate QR ({selectedProducts.size})
                  </button>
                )}
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setShowProductModal(true);
                  }}
                  className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 text-sm"
                >
                  + Add Product
                </button>
              </div>
            </div>
            
            <ProductList
              products={filteredProducts}
              brands={mockBrands}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
              onSelect={handleProductSelect}
              onSelectAll={handleSelectAll}
              selectedProducts={selectedProducts}
              currentBrandId={selectedBrand.id}
              userRole={user.role}
            />
          </div>
        );

      case 'qr':
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">QR Code Generator</h1>
              {selectedProducts.size > 0 && (
                <button
                  onClick={handleBulkQRGenerate}
                  className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 text-sm"
                >
                  Bulk Generate ({selectedProducts.size})
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map(product => (
                <div key={product.id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden">
                  <div className="p-4 border-b border-gray-300 dark:border-gray-600">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                          {product.name}
                        </h3>
                        <p className="text-xs text-gray-600 dark:text-gray-300 font-mono">
                          {product.sku}
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={selectedProducts.has(product.id)}
                        onChange={() => handleProductSelect(product.id)}
                        className="w-4 h-4 rounded border-gray-300 dark:border-gray-600"
                      />
                    </div>
                  </div>
                  <QRGenerator product={product} />
                  <div className="p-3 border-t border-gray-300 dark:border-gray-600">
                    <button
                      onClick={() => handleGenerateQR(product)}
                      className="w-full bg-black text-white py-2 rounded hover:bg-gray-800 text-sm"
                    >
                      Generate QR Code
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'scanner':
        return (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Scanner & Sales</h1>
            
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              <ScannerComponent 
                onScan={handleScan} 
                products={filteredProducts} 
              />
              
              <Cart 
                items={cart} 
                onCheckout={handleCheckout}
                onRemove={handleRemoveFromCart}
                onUpdateQuantity={handleUpdateQuantity}
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              View Not Implemented
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              The selected view is not available.
            </p>
          </div>
        );
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'} flex`}>
      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map(notification => (
          <Notification
            key={notification.id}
            notification={notification}
            onClose={() => removeNotification(notification.id)}
          />
        ))}
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={handleOverlayClick}
        />
      )}

      {/* Sidebar */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          selectedBrand={selectedBrand}
          setSelectedBrand={setSelectedBrand}
          user={user}
          brands={mockBrands}
        />

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto w-full">
            {renderCurrentView()}
            {/* PWA Components */}
            <InstallPrompt />
            <OfflineIndicator />
          </div>
        </main>
      </div>

      {/* Product Modal */}
      <Modal
        isOpen={showProductModal}
        onClose={() => {
          setShowProductModal(false);
          setEditingProduct(null);
        }}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
      >
        <ProductForm
          product={editingProduct || undefined}
          brandId={selectedBrand.id}
          onSave={handleSaveProduct}
          onClose={() => {
            setShowProductModal(false);
            setEditingProduct(null);
          }}
        />
      </Modal>

      {/* Single QR Modal */}
      <Modal
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
        title={qrProduct ? `QR Code - ${qrProduct.name}` : 'QR Code'}
      >
        {qrProduct && <QRGenerator product={qrProduct} />}
      </Modal>

      {/* Bulk QR Modal */}
      <Modal
        isOpen={showBulkQRModal}
        onClose={() => setShowBulkQRModal(false)}
        title="Bulk QR Code Generation"
        size="large"
      >
        <BulkQRGenerator
          selectedProducts={selectedProductObjects}
          onClose={() => setShowBulkQRModal(false)}
        />
      </Modal>
    </div>
  );
};

export default App;
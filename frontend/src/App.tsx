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
import { useLocalStorage } from './hooks/useLocalStorage';
import { mockBrands, mockProducts } from './data/mockData';
import type { Brand, Product, CartItem, User, Notification as NotificationType } from './types';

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
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [qrProduct, setQrProduct] = useState<Product | null>(null);

  // Apply dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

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
      addNotification('success', 'Product deleted successfully');
    }
  };

  const handleGenerateQR = (product: Product) => {
    setQrProduct(product);
    setShowQRModal(true);
  };

  // Scanner and cart management
  const handleScan = (product: Product) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    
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

  const handleCheckout = () => {
    // Update stock levels
    const updatedProducts = products.map(product => {
      const cartItem = cart.find(item => item.product.id === product.id);
      if (cartItem) {
        return { ...product, stock: product.stock - cartItem.quantity };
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

  // Render current view
  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <StatsCards products={filteredProducts} />;

      case 'products':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold dark:text-white">Product Management</h2>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setShowProductModal(true);
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2"
              >
                + Add Product
              </button>
            </div>
            <ProductList
              products={products}
              brands={mockBrands}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
              currentBrandId={selectedBrand.id}
              userRole={user.role}
            />
          </div>
        );

      case 'qr':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold dark:text-white">QR Code Generator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <div key={product.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold dark:text-white">{product.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{product.sku}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs ${
                      product.stock <= product.minStock 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {product.stock} in stock
                    </span>
                  </div>
                  <QRGenerator product={product} />
                  <button
                    onClick={() => handleGenerateQR(product)}
                    className="w-full mt-4 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                  >
                    Generate QR Code
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'scanner':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-xl font-bold mb-4 dark:text-white">QR Scanner</h3>
              <ScannerComponent onScan={handleScan} products={filteredProducts} />
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-xl font-bold mb-4 dark:text-white">
                Shopping Cart ({cart.length})
              </h3>
              <Cart 
                items={cart} 
                onCheckout={handleCheckout}
                onRemove={handleRemoveFromCart}
              />
            </div>
          </div>
        );

      default:
        return <div className="dark:text-white">View not implemented</div>;
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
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

      {/* Sidebar */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />

      {/* Main content */}
      <div className="lg:ml-64">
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
        <main className="p-6">
          {renderCurrentView()}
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

      {/* QR Modal */}
      <Modal
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
        title="QR Code"
      >
        {qrProduct && <QRGenerator product={qrProduct} />}
      </Modal>
    </div>
  );
};

export default App;
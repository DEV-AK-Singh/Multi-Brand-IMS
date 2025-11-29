import React from 'react';
import { X, Package, QrCode, ShoppingCart, LayoutDashboard } from 'lucide-react';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  currentView: string;
  setCurrentView: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sidebarOpen,
  setSidebarOpen,
  currentView,
  setCurrentView
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'qr', label: 'QR Generator', icon: QrCode },
    { id: 'scanner', label: 'Scanner & Sales', icon: ShoppingCart },
  ];

  const handleNavigation = (viewId: string) => {
    setCurrentView(viewId);
    // Close sidebar on mobile after selection
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r border-gray-300 dark:border-gray-600
        transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:z-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo and close button */}
        <div className="flex items-center justify-between p-4 border-b border-gray-300 dark:border-gray-600 h-16">
          <h1 className="text-xl font-bold dark:text-white">StyleStock Pro</h1>
          <button 
            onClick={() => setSidebarOpen(false)} 
            className="lg:hidden text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 p-1"
          >
            <X size={20} />
          </button>
        </div>
        
        {/* Navigation */}
        <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.id)}
              className={`
                w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-200 text-left
                ${currentView === item.id
                  ? 'bg-black text-white shadow-sm'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }
              `}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Brand info section */}
        <div className="p-4 border-t border-gray-300 dark:border-gray-600">
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              StyleStock Pro
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              v1.0.0
            </p>
          </div>
        </div>
      </div>
    </>
  );
};
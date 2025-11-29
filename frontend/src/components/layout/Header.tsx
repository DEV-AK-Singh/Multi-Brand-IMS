import React from 'react';
import { Menu, Sun, Moon } from 'lucide-react';
import type { Brand, User } from '../../types';

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  darkMode: boolean;
  setDarkMode: (mode: boolean) => void;
  selectedBrand: Brand;
  setSelectedBrand: (brand: Brand) => void;
  user: User;
  brands: Brand[];
}

export const Header: React.FC<HeaderProps> = ({
  sidebarOpen,
  setSidebarOpen,
  darkMode,
  setDarkMode,
  selectedBrand,
  setSelectedBrand,
  user,
  brands
}) => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-300 dark:border-gray-600 h-16 shrink-0">
      <div className="flex items-center justify-between h-full px-4">
        <div className="flex items-center gap-4">
          {/* Mobile menu button - only show on small screens */}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Menu size={20} className="dark:text-white" />
          </button>
          
          {/* Brand selector - only show for admin users */}
          {user.role === 'admin' && (
            <div className="hidden sm:block">
              <select
                value={selectedBrand.id}
                onChange={(e) => setSelectedBrand(brands.find(b => b.id === e.target.value) || brands[0])}
                className="border border-gray-300 dark:border-gray-600 rounded px-3 py-1 bg-white dark:bg-gray-700 dark:text-white text-sm"
              >
                {brands.map(brand => (
                  <option key={brand.id} value={brand.id}>{brand.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {/* Theme toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? (
              <Sun size={20} className="text-yellow-500" />
            ) : (
              <Moon size={20} className="text-gray-600" />
            )}
          </button>
          
          {/* User info */}
          <div className="text-right">
            <p className="text-sm font-medium dark:text-white">{user.email}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400 capitalize">
              {user.role.replace('_', ' ')}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
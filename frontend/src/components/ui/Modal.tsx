import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'default' | 'large';
}

export const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  size = 'default' 
}) => {
  if (!isOpen) return null;

  const sizeClasses = {
    default: 'max-w-2xl',
    large: 'max-w-6xl'
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`
        bg-white dark:bg-gray-800 rounded-lg w-full ${sizeClasses[size]} 
        max-h-[90vh] overflow-hidden flex flex-col
      `}>
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-300 dark:border-gray-600 flex-shrink-0">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};
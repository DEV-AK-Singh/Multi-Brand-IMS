import React from 'react';
import { Wifi, WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) {
    return null;
  }

  return (
    <div className="fixed top-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 z-50 animate-slide-down">
      <div className="flex items-center gap-3">
        <WifiOff size={20} className="text-yellow-600 dark:text-yellow-400" />
        <div className="flex-1">
          <p className="text-yellow-800 dark:text-yellow-300 text-sm font-medium">
            You are offline
          </p>
          <p className="text-yellow-700 dark:text-yellow-400 text-xs">
            Some features may be limited
          </p>
        </div>
      </div>
    </div>
  );
};
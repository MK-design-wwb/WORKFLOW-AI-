import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { MoonIcon, SunIcon } from './icons/Icons';
import PricingModal from './premium/PricingModal';

const Settings: React.FC = () => {
  const { 
    isAuthenticated, 
    isPremium, 
    login, 
    logout, 
    deleteAccount 
  } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);


  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action is irreversible.')) {
      deleteAccount();
    }
  };

  return (
    <div>
       {isPricingModalOpen && <PricingModal onClose={() => setIsPricingModalOpen(false)} />}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-400 to-gray-600">Settings</h2>
        <p className="text-gray-600 dark:text-gray-400">Manage your preferences and account.</p>
      </div>

      <div className="space-y-8">
        {/* Theme Settings */}
        <div className="p-6 bg-gray-100 dark:bg-gray-900/50 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Appearance</h3>
          <div className="flex items-center justify-between">
            <span className="text-gray-700 dark:text-gray-300">Theme</span>
            <button 
              onClick={toggleTheme} 
              className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>
          </div>
        </div>

        {/* Account Settings */}
        <div className="p-6 bg-gray-100 dark:bg-gray-900/50 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Account</h3>
          {isAuthenticated ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Status</span>
                <span className={`px-3 py-1 text-sm font-semibold rounded-full ${isPremium ? 'bg-yellow-200 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}>
                  {isPremium ? 'Premium' : 'Standard'}
                </span>
              </div>
              {!isPremium ? (
                <button
                  onClick={() => setIsPricingModalOpen(true)}
                  className="w-full bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-yellow-600 transition-colors"
                >
                  Upgrade to Premium
                </button>
              ) : (
                 <button
                  onClick={() => alert("Redirecting to subscription management...")}
                  className="w-full bg-gray-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Manage Subscription
                </button>
              )}
              <button
                onClick={logout}
                className="w-full bg-gray-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Logout
              </button>
              <button
                onClick={handleDeleteAccount}
                className="w-full text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Delete Account
              </button>
            </div>
          ) : (
            <div>
              <p className="text-gray-700 dark:text-gray-300 mb-4">Log in to manage your account.</p>
              <button
                onClick={login}
                className="w-full bg-blue-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
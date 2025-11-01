import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { CrownIcon } from '../icons/Icons';

const PricingModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { activatePremium } = useAuth();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [redemptionCode, setRedemptionCode] = useState('');
  const [codeError, setCodeError] = useState('');

  // Use the specific Gumroad URL provided by the user
  const GUMROAD_URL = 'https://contentcraft18.gumroad.com/l/workflowaipro';

  const handleUpgrade = () => {
    // Open payment link in a new tab
    window.open(GUMROAD_URL, '_blank', 'noopener,noreferrer');
    // Simulate successful payment by activating premium in the app
    activatePremium();
    onClose();
  };

  const handleRedeemCode = () => {
    // Hardcoded premium code for demo purposes, case-insensitive
    if (redemptionCode.trim().toUpperCase() === 'WORKFLOW AI PRO 2025') {
      activatePremium();
      onClose();
    } else {
      setCodeError('Invalid code. Please try again.');
    }
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 transition-opacity duration-300">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-2xl max-w-md w-full transform transition-all duration-300 scale-95 animate-modal-enter">
        <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 dark:bg-yellow-900">
                <CrownIcon className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <h2 className="text-2xl font-bold mt-4 text-gray-900 dark:text-white">Upgrade to Premium</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Unlock the full power of WORKFLOW AI.
            </p>
        </div>
        
        <div className="mt-6 space-y-4">
            <div className="flex items-start">
                <div className="flex-shrink-0 h-5 w-5 text-green-500 dark:text-green-400">✓</div>
                <p className="ml-3 text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-semibold">High-Quality Image Generation</span> using the powerful Imagen 4 model.
                </p>
            </div>
            <div className="flex items-start">
                <div className="flex-shrink-0 h-5 w-5 text-green-500 dark:text-green-400">✓</div>
                <p className="ml-3 text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-semibold">Higher Rate Limits</span> for all features.
                </p>
            </div>
             <div className="flex items-start">
                <div className="flex-shrink-0 h-5 w-5 text-green-500 dark:text-green-400">✓</div>
                <p className="ml-3 text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-semibold">Priority Access</span> to new and upcoming features.
                </p>
            </div>
        </div>
        
        <div className="mt-8 flex justify-center p-1 bg-gray-200 dark:bg-gray-700 rounded-full">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`w-1/2 px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-200 ${
              billingCycle === 'monthly' ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-300/50 dark:hover:bg-gray-600/50'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`w-1/2 px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-200 ${
              billingCycle === 'yearly' ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-300/50 dark:hover:bg-gray-600/50'
            }`}
          >
            Yearly
          </button>
        </div>

        <div className="mt-6 text-center p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg relative overflow-hidden">
           {billingCycle === 'yearly' && (
             <span className="absolute top-0 right-0 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">SAVE 8%</span>
           )}
           <p className="text-3xl font-extrabold text-gray-900 dark:text-white">
             {billingCycle === 'monthly' ? '$10' : '$110'}
             <span className="text-base font-medium text-gray-500 dark:text-gray-400">
                {billingCycle === 'monthly' ? ' / month' : ' / year'}
             </span>
           </p>
        </div>
        
        <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-5">
            <p className="text-center text-sm text-gray-600 dark:text-gray-400">Already have a code?</p>
            <div className="mt-2 flex gap-2">
                <input
                    type="text"
                    value={redemptionCode}
                    onChange={(e) => {
                        setRedemptionCode(e.target.value);
                        setCodeError('');
                    }}
                    placeholder="Enter premium code"
                    className="flex-1 block w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                <button
                    onClick={handleRedeemCode}
                    className="px-4 py-2 rounded-md bg-gray-600 text-white font-semibold hover:bg-gray-700 transition-colors"
                >
                    Redeem
                </button>
            </div>
            {codeError && <p className="mt-2 text-center text-sm text-red-500">{codeError}</p>}
        </div>

        <div className="mt-6 flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Maybe Later
          </button>
          <button
            onClick={handleUpgrade}
            className="px-4 py-2 rounded-md bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors shadow-md"
          >
            Upgrade via Gumroad
          </button>
        </div>
      </div>
       <style>{`
        @keyframes modal-enter {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-modal-enter {
          animation: modal-enter 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default PricingModal;
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Copy, RefreshCw, Check, Shield } from 'lucide-react';

export default function PasswordGenerator() {
  const [length, setLength] = useState(12);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSpecialChars, setIncludeSpecialChars] = useState(true);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [refreshAlert, setRefreshAlert] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const warningTimeoutRef = useRef(null);
  const copiedTimeoutRef = useRef(null);
  const refreshTimeoutRef = useRef(null);

  const calculatePasswordStrength = useCallback(() => {
    let strength = 0;
    if (length >= 8) strength += 25;
    if (length >= 12) strength += 25;
    if (includeNumbers) strength += 25;
    if (includeSpecialChars) strength += 25;
    return Math.min(strength, 100);
  }, [length, includeNumbers, includeSpecialChars]);

  const getStrengthLabel = useCallback(() => {
    const strength = calculatePasswordStrength();
    if (strength <= 25) return { text: 'Weak', color: 'bg-red-500', textColor: 'text-red-500', borderColor: 'border-red-500/40', shadowColor: 'shadow-red-500/30' };
    if (strength <= 50) return { text: 'Fair', color: 'bg-orange-500', textColor: 'text-orange-500', borderColor: 'border-orange-500/40', shadowColor: 'shadow-orange-500/30' };
    if (strength <= 75) return { text: 'Good', color: 'bg-yellow-500', textColor: 'text-yellow-500', borderColor: 'border-yellow-500/40', shadowColor: 'shadow-yellow-500/30' };
    return { text: 'Strong', color: 'bg-green-500', textColor: 'text-green-500', borderColor: 'border-green-500/40', shadowColor: 'shadow-green-500/30' };
  }, [calculatePasswordStrength]);

  const generatePassword = useCallback((fromButton = false) => {
    let charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (includeNumbers) charset += '0123456789';
    if (includeSpecialChars) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let newPassword = '';
    for (let i = 0; i < length; i++) {
      newPassword += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    
    setPassword(newPassword);
    
    if (fromButton) {
      setIsRefreshing(true);
      setRefreshAlert(true);
      if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = setTimeout(() => {
        setRefreshAlert(false);
        setIsRefreshing(false);
      }, 2000);
    }
    
    if (copied) {
      setShowWarning(true);
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
      warningTimeoutRef.current = setTimeout(() => setShowWarning(false), 3000);
    }
  }, [length, includeNumbers, includeSpecialChars, copied]);

  useEffect(() => {
    generatePassword();
  }, [length, includeNumbers, includeSpecialChars]);

  useEffect(() => {
    return () => {
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
      if (copiedTimeoutRef.current) clearTimeout(copiedTimeoutRef.current);
      if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
    };
  }, []);

  const copyToClipboard = useCallback(() => {
    navigator.clipboard.writeText(password);
    setCopied(true);
    if (copiedTimeoutRef.current) clearTimeout(copiedTimeoutRef.current);
    copiedTimeoutRef.current = setTimeout(() => setCopied(false), 1500);
  }, [password]);

  const strengthInfo = getStrengthLabel();
  const strengthPercentage = calculatePasswordStrength();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-5 font-sans relative overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -top-48 -left-48 animate-pulse" />
      <div className="absolute w-80 h-80 bg-blue-500/10 rounded-full blur-3xl -bottom-40 -right-40 animate-pulse delay-1000" />

      <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-11 max-w-2xl w-full shadow-2xl border border-white/10 relative z-10 animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-center gap-3 mb-9">
          <Shield size={36} className="text-purple-500 animate-pulse" />
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-purple-400 tracking-tight">
            Password Generator
          </h1>
        </div>

        {/* Warning Alert */}
        {showWarning && (
          <div className="bg-red-500/15 border border-red-500/50 rounded-2xl p-4 mb-5 text-red-300 text-sm text-center font-medium animate-slide-in-shake">
            ⚠️ Password changed! Please copy the new one.
          </div>
        )}

        {/* Success Alert */}
        {refreshAlert && (
          <div className="bg-green-500/15 border border-green-500/50 rounded-2xl p-4 mb-5 text-green-300 text-sm text-center font-medium animate-slide-in">
            ✓ New password generated successfully!
          </div>
        )}

        {/* Password Display Box */}
        <div className={`bg-black/40 rounded-2xl p-6 mb-6 border-2 border-purple-500/30 min-h-24 flex items-center justify-between gap-4 shadow-inner transition-all duration-300 ${isRefreshing ? 'animate-pulse-once' : ''}`}>
          <div className="text-white text-lg font-semibold break-all flex-1 font-mono tracking-wider text-shadow">
            {password}
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={copyToClipboard}
              className={`${
                copied 
                  ? 'bg-gradient-to-br from-green-500 to-green-600 scale-110 shadow-lg shadow-green-500/40' 
                  : 'bg-white/10 hover:bg-white/15'
              } border-none rounded-xl p-4 cursor-pointer transition-all duration-200 flex items-center justify-center shadow-md`}
            >
              {copied ? <Check size={22} className="text-white" /> : <Copy size={22} className="text-white" />}
            </button>
            
            <button
              onClick={() => generatePassword(true)}
              disabled={isRefreshing}
              className={`bg-gradient-to-br from-purple-500 to-purple-700 border-none rounded-xl p-4 cursor-pointer transition-all duration-300 flex items-center justify-center shadow-lg shadow-purple-500/30 hover:scale-105 hover:shadow-purple-500/50 ${isRefreshing ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              <RefreshCw 
                size={22} 
                className={`text-white ${isRefreshing ? 'animate-spin-once' : ''}`}
              />
            </button>
          </div>
        </div>

        {/* Password Strength Bar */}
        <div className="mb-8 bg-black/30 p-5 rounded-2xl border border-white/10">
          <div className="flex justify-between items-center mb-3">
            <span className="text-white text-base font-semibold flex items-center gap-2">
              <Shield size={18} className={strengthInfo.textColor} />
              Password Strength
            </span>
            <span className={`${strengthInfo.textColor} text-base font-bold uppercase tracking-wider`}>
              {strengthInfo.text}
            </span>
          </div>
          
          <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden shadow-inner">
            <div 
              className={`h-full ${strengthInfo.color} rounded-full transition-all duration-500 ease-out shadow-lg ${strengthInfo.shadowColor} animate-grow-width`}
              style={{ width: `${strengthPercentage}%` }}
            />
          </div>
        </div>

        {/* Length Slider */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <label className="text-white text-base font-semibold">
              Password Length
            </label>
            <span className={`${strengthInfo.textColor} text-2xl font-extrabold bg-black/40 px-5 py-2 rounded-xl border-2 ${strengthInfo.borderColor} shadow-md ${strengthInfo.shadowColor} transition-all duration-300`}>
              {length}
            </span>
          </div>
          
          <input
            type="range"
            min="6"
            max="100"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full h-2.5 rounded-lg outline-none cursor-pointer appearance-none transition-all duration-300 range-slider"
            style={{
              background: `linear-gradient(to right, ${strengthInfo.color === 'bg-red-500' ? '#ef4444' : strengthInfo.color === 'bg-orange-500' ? '#f97316' : strengthInfo.color === 'bg-yellow-500' ? '#eab308' : '#22c55e'} 0%, ${strengthInfo.color === 'bg-red-500' ? '#ef4444' : strengthInfo.color === 'bg-orange-500' ? '#f97316' : strengthInfo.color === 'bg-yellow-500' ? '#eab308' : '#22c55e'} ${((length - 6) / 94) * 100}%, rgba(255, 255, 255, 0.2) ${((length - 6) / 94) * 100}%, rgba(255, 255, 255, 0.2) 100%)`
            }}
          />
        </div>

        {/* Options Checkboxes */}
        <div className="flex flex-col gap-4">
          <label className={`flex items-center cursor-pointer ${includeNumbers ? 'bg-purple-500/10 border-2 border-purple-500/40 shadow-md shadow-purple-500/20' : 'bg-white/5 border border-white/10'} p-5 rounded-2xl transition-all duration-300 hover:translate-x-1 hover:bg-purple-500/15`}>
            <input
              type="checkbox"
              checked={includeNumbers}
              onChange={(e) => setIncludeNumbers(e.target.checked)}
              className="w-6 h-6 mr-4 cursor-pointer accent-purple-500"
            />
            <span className="text-white text-base font-medium flex-1">
              Include Numbers
            </span>
            <span className="text-purple-400 text-xs font-semibold bg-purple-500/20 px-3 py-1 rounded-lg">
              0-9
            </span>
          </label>

          <label className={`flex items-center cursor-pointer ${includeSpecialChars ? 'bg-purple-500/10 border-2 border-purple-500/40 shadow-md shadow-purple-500/20' : 'bg-white/5 border border-white/10'} p-5 rounded-2xl transition-all duration-300 hover:translate-x-1 hover:bg-purple-500/15`}>
            <input
              type="checkbox"
              checked={includeSpecialChars}
              onChange={(e) => setIncludeSpecialChars(e.target.checked)}
              className="w-6 h-6 mr-4 cursor-pointer accent-purple-500"
            />
            <span className="text-white text-base font-medium flex-1">
              Include Special Characters
            </span>
            <span className="text-purple-400 text-xs font-semibold bg-purple-500/20 px-3 py-1 rounded-lg">
              !@#$
            </span>
          </label>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-white/40 text-sm italic">
          🔄 Password automatically refreshes on page reload
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slide-in-shake {
          0% {
            opacity: 0;
            transform: translateY(-10px);
          }
          50% {
            opacity: 1;
            transform: translateY(0);
          }
          60% {
            transform: translateX(-5px);
          }
          80% {
            transform: translateX(5px);
          }
          100% {
            transform: translateX(0);
          }
        }
        
        @keyframes spin-once {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        
        @keyframes pulse-once {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
          }
        }
        
        @keyframes grow-width {
          from {
            width: 0%;
          }
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out;
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease;
        }
        
        .animate-slide-in-shake {
          animation: slide-in-shake 0.5s ease;
        }
        
        .animate-spin-once {
          animation: spin-once 0.5s linear;
        }
        
        .animate-pulse-once {
          animation: pulse-once 0.5s ease;
        }
        
        .animate-grow-width {
          animation: grow-width 0.6s ease-out;
        }
        
        .text-shadow {
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
        }
        
        .range-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: linear-gradient(135deg, #fff 0%, #e5e5e5 100%);
          cursor: pointer;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.4);
          transition: all 0.2s ease;
        }
        
        .range-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
        }
        
        .range-slider::-webkit-slider-thumb:active {
          transform: scale(1.1);
        }
        
        .range-slider::-moz-range-thumb {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: linear-gradient(135deg, #fff 0%, #e5e5e5 100%);
          cursor: pointer;
          border: none;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.4);
          transition: all 0.2s ease;
        }
        
        .range-slider::-moz-range-thumb:hover {
          transform: scale(1.2);
        }
      `}</style>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { DerivAccount } from '../types';

interface Props {
  onLogin: (account: DerivAccount) => void;
}

export const LoginModal: React.FC<Props> = ({ onLogin }) => {
  const [appId, setAppId] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [isDemo, setIsDemo] = useState(true);
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('deriv_persistent_session');
    if (saved) {
      const data = JSON.parse(saved);
      setAppId(data.appId);
      setApiToken(data.apiToken);
      setIsDemo(data.isDemo);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appId || !apiToken) return;
    
    const accountData = { appId, apiToken, isDemo, rememberMe };
    
    if (rememberMe) {
      localStorage.setItem('deriv_persistent_session', JSON.stringify(accountData));
    } else {
      localStorage.removeItem('deriv_persistent_session');
    }
    
    onLogin(accountData);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="bg-[#1e2329] w-full max-w-md rounded-2xl border border-[#2b3139] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="p-8">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-[#ff444f] rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-lg">D</div>
          </div>
          <h2 className="text-2xl font-black text-white text-center mb-2 uppercase tracking-tight">Binary Terminal</h2>
          <p className="text-gray-500 text-center text-sm mb-8">Authenticate with your Deriv API credentials</p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest block mb-2">App ID</label>
              <input 
                type="text" 
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                placeholder="Enter App ID"
                className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-xl p-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#ff444f]/50 transition-all"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest block mb-2">API Token</label>
              <input 
                type="password" 
                value={apiToken}
                onChange={(e) => setApiToken(e.target.value)}
                placeholder="Enter API Token"
                className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-xl p-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#ff444f]/50 transition-all"
                required
              />
            </div>
            
            <div className="flex items-center gap-2 py-2">
              <input 
                type="checkbox" 
                id="remember" 
                checked={rememberMe} 
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 accent-[#ff444f] cursor-pointer"
              />
              <label htmlFor="remember" className="text-xs text-gray-400 font-bold cursor-pointer select-none">Remember these credentials</label>
            </div>
            
            <div className="flex bg-[#0b0e11] rounded-xl p-1 border border-[#2b3139]">
              <button 
                type="button"
                onClick={() => setIsDemo(true)}
                className={`flex-1 py-2 rounded-lg text-xs font-black transition-all ${isDemo ? 'bg-[#ff444f] text-white' : 'text-gray-500 hover:text-white'}`}
              >DEMO</button>
              <button 
                type="button"
                onClick={() => setIsDemo(false)}
                className={`flex-1 py-2 rounded-lg text-xs font-black transition-all ${!isDemo ? 'bg-[#ff444f] text-white' : 'text-gray-500 hover:text-white'}`}
              >REAL</button>
            </div>

            <button 
              type="submit"
              className="w-full bg-[#ff444f] hover:bg-[#ff5b65] py-4 rounded-xl font-black text-white shadow-lg transition-all mt-4 transform active:scale-95"
            >
              LOGIN TO DERIV
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <a 
              href="https://api.deriv.com/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-[10px] text-gray-600 hover:text-[#ff444f] uppercase font-black tracking-widest transition-colors"
            >
              Get App ID / API Token
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

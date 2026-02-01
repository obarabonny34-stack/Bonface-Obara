
import React, { useState, useMemo } from 'react';
import { ASSETS } from '../constants';
import { Asset, AssetType } from '../types';

interface Props {
  selected: Asset;
  onSelect: (asset: Asset) => void;
}

export const AssetSelector: React.FC<Props> = ({ selected, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState('');

  const filteredAssets = useMemo(() => {
    return ASSETS.filter(a => 
      a.name.toLowerCase().includes(filter.toLowerCase()) || 
      a.symbol.toLowerCase().includes(filter.toLowerCase())
    );
  }, [filter]);

  const categories = Array.from(new Set(ASSETS.map(a => a.type)));

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-2 bg-[#2b3139] border border-[#3c444e] rounded-xl hover:bg-[#323a45] transition-all"
      >
        <div className="w-8 h-8 rounded-full bg-[#ff444f]/10 flex items-center justify-center text-[#ff444f] font-black">
          {selected.symbol.slice(0, 1)}
        </div>
        <div className="text-left">
          <div className="text-[8px] text-gray-500 font-black leading-none mb-1 uppercase tracking-widest">Market</div>
          <div className="font-black text-sm flex items-center gap-2 text-white">
            {selected.name}
            <span className={`text-[10px] transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>▼</span>
          </div>
        </div>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute top-full left-0 mt-2 w-80 bg-[#1e2329] border border-[#2b3139] rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[70vh]">
            <div className="p-3 border-b border-[#2b3139]">
              <input 
                type="text" 
                placeholder="Search markets..." 
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#ff444f]/50"
              />
            </div>
            <div className="flex-1 overflow-y-auto p-2 scrollbar-hide">
              {categories.map(cat => {
                const catAssets = filteredAssets.filter(a => a.type === cat);
                if (catAssets.length === 0) return null;
                return (
                  <div key={cat} className="mb-4">
                    <div className="px-3 py-1.5 text-[9px] font-black text-gray-500 uppercase tracking-[0.2em]">{cat}</div>
                    <div className="space-y-1 mt-1">
                      {catAssets.map(asset => (
                        <button
                          key={asset.id}
                          onClick={() => {
                            onSelect(asset);
                            setIsOpen(false);
                          }}
                          className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${selected.id === asset.id ? 'bg-[#ff444f]/10 border border-[#ff444f]/20' : 'hover:bg-[#2b3139]'}`}
                        >
                          <div className="flex flex-col items-start">
                            <span className={`text-xs font-black ${selected.id === asset.id ? 'text-[#ff444f]' : 'text-gray-200'}`}>{asset.name}</span>
                            <span className="text-[9px] text-gray-500 font-bold">{asset.symbol}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

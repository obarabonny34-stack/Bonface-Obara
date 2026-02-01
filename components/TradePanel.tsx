
import React, { useState, useEffect } from 'react';
import { TradingMode, Position, Asset } from '../types';
import { TRADE_TYPES } from '../constants';
import { DigitStats } from './DigitStats';

interface Props {
  onTrade: (params: Partial<Position>) => void;
  balance: number;
  currentPrice: number;
  mode: TradingMode;
  digitStats: number[];
  asset: Asset;
}

export const TradePanel: React.FC<Props> = ({ onTrade, balance, currentPrice, mode, digitStats, asset }) => {
  const [stake, setStake] = useState(10);
  const [duration, setDuration] = useState(5);
  const [durationUnit, setDurationUnit] = useState<'s' | 't'>('t');
  const [contractType, setContractType] = useState(TRADE_TYPES[1].id); // Default to Binary for Binary mode
  const [prediction, setPrediction] = useState(5);

  // Sync mode specific defaults
  useEffect(() => {
    if (mode === TradingMode.BINARY) {
      setDurationUnit('t');
      setDuration(5);
      if (contractType === 'rise_fall') setContractType('matches_differs');
    } else {
      setDurationUnit('s');
      setDuration(60);
      setContractType('rise_fall');
    }
  }, [mode]);

  const handleExecute = (type: string) => {
    onTrade({
      type: `${contractType.toUpperCase()}_${type}`,
      stake,
      duration,
      durationUnit,
      prediction: (contractType === 'matches_differs' || contractType === 'over_under') ? prediction : undefined
    });
  };

  const filteredTypes = TRADE_TYPES.filter(t => t.modes.includes(mode));

  return (
    <div className="flex flex-col h-full bg-[#161a1e] text-[#c2c2c2] overflow-hidden">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
        {/* Market Selector & Contract Type Overlay */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-[#858585] uppercase tracking-wider flex justify-between">
            Contract Type
            <span className="text-blue-500 cursor-pointer">ℹ️</span>
          </label>
          <div className="relative group">
             <select 
               value={contractType}
               onChange={(e) => setContractType(e.target.value)}
               className="w-full bg-[#2b3139] border border-transparent hover:border-[#474d57] rounded-lg p-3 text-sm font-bold text-white appearance-none cursor-pointer transition-all"
             >
               {filteredTypes.map(t => (
                 <option key={t.id} value={t.id}>{t.name}</option>
               ))}
             </select>
             <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">▼</div>
          </div>
        </div>

        {/* Stake Input - Styled like Deriv */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-[#858585] uppercase tracking-wider flex justify-between">
            Stake
            <span className="text-gray-500">USD</span>
          </label>
          <div className="flex items-center bg-[#2b3139] rounded-lg border border-transparent focus-within:border-[#474d57] transition-all overflow-hidden">
             <button onClick={() => setStake(prev => Math.max(0.35, prev - 1))} className="p-3 text-xl hover:bg-[#323a45] transition-colors">−</button>
             <input 
               type="number" 
               value={stake} 
               onChange={(e) => setStake(Math.max(0.35, Number(e.target.value)))}
               className="w-full bg-transparent text-center font-bold text-white text-lg focus:outline-none"
             />
             <button onClick={() => setStake(prev => prev + 1)} className="p-3 text-xl hover:bg-[#323a45] transition-colors">+</button>
          </div>
        </div>

        {/* Duration / Ticks Input */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-[#858585] uppercase tracking-wider">
            {durationUnit === 't' ? 'Ticks' : 'Duration'}
          </label>
          <div className="flex items-center bg-[#2b3139] rounded-lg border border-transparent focus-within:border-[#474d57] transition-all overflow-hidden">
             <button onClick={() => setDuration(prev => Math.max(1, prev - 1))} className="p-3 text-xl hover:bg-[#323a45] transition-colors">−</button>
             <input 
               type="number" 
               value={duration} 
               onChange={(e) => setDuration(Math.max(1, Number(e.target.value)))}
               className="w-full bg-transparent text-center font-bold text-white text-lg focus:outline-none"
             />
             <button onClick={() => setDuration(prev => prev + 1)} className="p-3 text-xl hover:bg-[#323a45] transition-colors">+</button>
             {mode === TradingMode.DTRADER && (
               <button 
                 onClick={() => setDurationUnit(u => u === 's' ? 't' : 's')}
                 className="px-4 h-full bg-[#1e2329] text-[10px] font-black text-blue-400 hover:text-white transition-colors border-l border-[#2b3139]"
               >
                 {durationUnit.toUpperCase()}
               </button>
             )}
          </div>
        </div>

        {/* Binary Digits Keypad Integration */}
        {(contractType === 'matches_differs' || contractType === 'over_under') && (
          <div className="space-y-2 pt-2 border-t border-[#2b3139]">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-bold text-[#858585] uppercase tracking-wider">Digit Prediction</label>
              <span className="text-[10px] text-blue-400 font-bold">Payout: {contractType === 'matches_differs' ? '850%' : '95%'}</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[...Array(10).keys()].map(d => {
                const freq = digitStats[d];
                return (
                  <button
                    key={d}
                    onClick={() => setPrediction(d)}
                    className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all duration-200 ${
                      prediction === d 
                        ? 'bg-blue-600 border-blue-400 text-white shadow-lg' 
                        : 'bg-[#2b3139] border-transparent text-[#858585] hover:text-white hover:bg-[#323a45]'
                    }`}
                  >
                    <span className="text-sm font-black">{d}</span>
                    <span className={`text-[7px] font-bold ${prediction === d ? 'text-blue-100' : 'text-gray-500'}`}>
                      {freq.toFixed(1)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {mode === TradingMode.BINARY && (
          <div className="pt-2">
            <DigitStats lastPrice={currentPrice} stats={digitStats} decimals={asset.decimals} />
          </div>
        )}
      </div>

      {/* Fixed Execution Buttons at bottom - Matching screenshot style */}
      <div className="p-4 bg-[#161a1e] border-t border-[#2b3139] space-y-3">
        {contractType === 'rise_fall' ? (
          <>
            <button 
              onClick={() => handleExecute('BUY')}
              className="w-full flex items-center justify-between p-4 bg-[#00a876] hover:bg-[#00c087] rounded-xl text-white font-black shadow-lg transition-transform active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">📈</div>
                <div className="flex flex-col items-start">
                  <span className="text-sm tracking-widest">RISE</span>
                </div>
              </div>
              <span className="text-lg font-mono">{(stake * 1.95).toFixed(2)} USD</span>
            </button>
            <button 
              onClick={() => handleExecute('SELL')}
              className="w-full flex items-center justify-between p-4 bg-[#e31e31] hover:bg-[#ff4d4f] rounded-xl text-white font-black shadow-lg transition-transform active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">📉</div>
                <div className="flex flex-col items-start">
                  <span className="text-sm tracking-widest">FALL</span>
                </div>
              </div>
              <span className="text-lg font-mono">{(stake * 1.95).toFixed(2)} USD</span>
            </button>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => handleExecute(contractType === 'matches_differs' ? 'MATCHES' : 'OVER')}
              className="flex flex-col items-center justify-center p-4 bg-[#00a876] hover:bg-[#00c087] rounded-xl text-white font-black transition-transform active:scale-[0.98]"
            >
              <span className="text-[10px] tracking-widest uppercase mb-1">
                {contractType === 'matches_differs' ? 'MATCHES' : `OVER ${prediction}`}
              </span>
              <span className="text-sm">{(stake * (contractType === 'matches_differs' ? 9.5 : 1.95)).toFixed(2)} USD</span>
            </button>
            <button 
              onClick={() => handleExecute(contractType === 'matches_differs' ? 'DIFFERS' : 'UNDER')}
              className="flex flex-col items-center justify-center p-4 bg-[#e31e31] hover:bg-[#ff4d4f] rounded-xl text-white font-black transition-transform active:scale-[0.98]"
            >
              <span className="text-[10px] tracking-widest uppercase mb-1">
                {contractType === 'matches_differs' ? 'DIFFERS' : `UNDER ${prediction}`}
              </span>
              <span className="text-sm">{(stake * (contractType === 'matches_differs' ? 1.1 : 1.95)).toFixed(2)} USD</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};


import React from 'react';

interface Props {
  lastPrice: number;
  stats: number[];
  decimals: number;
}

export const DigitStats: React.FC<Props> = ({ lastPrice, stats, decimals }) => {
  const priceStr = lastPrice.toFixed(decimals);
  const currentDigit = parseInt(priceStr.charAt(priceStr.length - 1), 10);
  
  const maxVal = Math.max(...stats);
  const minVal = Math.min(...stats);

  return (
    <div className="bg-[#1e2329]/50 rounded-xl p-4 border border-[#2b3139]">
      <div className="flex justify-between items-center mb-4">
        <span className="text-[10px] font-black text-[#858585] uppercase tracking-widest">Digit Stats (1k Ticks)</span>
        <div className="flex items-center gap-1.5">
           <span className="text-[9px] text-gray-500 font-bold">L:</span>
           <span className="text-sm font-black text-blue-400 font-mono">{currentDigit}</span>
        </div>
      </div>
      
      <div className="flex items-end gap-1 h-20">
        {stats.map((percentage, digit) => {
          const isHighest = percentage === maxVal;
          const isLowest = percentage === minVal;
          const isCurrent = digit === currentDigit;
          
          return (
            <div key={digit} className="flex-1 flex flex-col items-center gap-1 group relative">
              <div 
                className={`w-full rounded-t-sm transition-all duration-500 ${
                  isCurrent ? 'bg-blue-600' : 
                  isHighest ? 'bg-[#00a876]/40' : 
                  isLowest ? 'bg-[#e31e31]/40' : 'bg-[#2b3139]'
                }`}
                style={{ height: `${Math.max(percentage * 3, 5)}%` }}
              >
                {isCurrent && (
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"></div>
                )}
              </div>
              <span className={`text-[8px] font-black ${isCurrent ? 'text-white' : 'text-gray-600'}`}>
                {digit}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

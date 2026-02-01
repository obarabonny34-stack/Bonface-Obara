
import React, { useMemo } from 'react';
import { ResponsiveContainer, ComposedChart, XAxis, YAxis, Tooltip, Bar, Cell, Area, ReferenceLine } from 'recharts';
import { Candlestick, Asset, TradingMode } from '../types';

interface Props {
  candles: Candlestick[];
  asset: Asset;
  mode: TradingMode;
}

export const TradingChart: React.FC<Props> = ({ candles, asset, mode }) => {
  const chartData = useMemo(() => {
    if (mode === TradingMode.DTRADER) {
      return candles.map(c => ({
        ...c,
        color: c.close >= c.open ? '#00a876' : '#e31e31',
        openClose: [c.open, c.close],
        highLow: [c.low, c.high]
      }));
    } else {
      return candles.map(c => ({
        time: c.time,
        price: c.close
      }));
    }
  }, [candles, mode]);

  const lastPrice = candles[candles.length - 1]?.close || 0;
  const isUp = candles[candles.length - 1]?.close >= candles[candles.length - 2]?.close;

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#0b0e11]">
      {/* Background Symbol Overlay */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none">
         <span className="text-[20vw] font-black">{asset.symbol}</span>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        {mode === TradingMode.DTRADER ? (
          <ComposedChart data={chartData} margin={{ top: 20, right: 80, left: 10, bottom: 20 }}>
            <XAxis dataKey="time" hide />
            <YAxis 
              domain={['auto', 'auto']} 
              orientation="right" 
              tick={{ fill: '#858585', fontSize: 10, fontWeight: 'bold' }} 
              axisLine={false} 
              tickLine={false} 
              mirror={false}
              tickCount={8}
            />
            <Tooltip contentStyle={{ backgroundColor: '#1e2329', border: 'none', borderRadius: '8px', color: '#eaeaeb' }} itemStyle={{ color: '#00c087' }} labelFormatter={() => ''} />
            <Bar dataKey="highLow" barSize={1} isAnimationActive={false}>
              {chartData.map((entry: any, index: number) => (
                <Cell key={`wick-${index}`} fill={entry.color} />
              ))}
            </Bar>
            <Bar dataKey="openClose" barSize={8} isAnimationActive={false}>
              {chartData.map((entry: any, index: number) => (
                <Cell key={`body-${index}`} fill={entry.color} />
              ))}
            </Bar>
            <ReferenceLine y={lastPrice} stroke={isUp ? '#00a876' : '#e31e31'} strokeDasharray="3 3" />
          </ComposedChart>
        ) : (
          <ComposedChart data={chartData} margin={{ top: 20, right: 80, left: 10, bottom: 20 }}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isUp ? "#00a876" : "#e31e31"} stopOpacity={0.2}/>
                <stop offset="95%" stopColor={isUp ? "#00a876" : "#e31e31"} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="time" hide />
            <YAxis 
              domain={['auto', 'auto']} 
              orientation="right" 
              tick={{ fill: '#858585', fontSize: 10, fontWeight: 'bold' }} 
              axisLine={false} 
              tickLine={false} 
              tickCount={10}
            />
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke={isUp ? "#00a876" : "#e31e31"} 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorPrice)" 
              isAnimationActive={false}
            />
            <ReferenceLine y={lastPrice} stroke={isUp ? "#00a876" : "#e31e31"} strokeDasharray="2 2" />
          </ComposedChart>
        )}
      </ResponsiveContainer>
      
      {/* Current Price Highlight Badge on Axis - Matching Screenshot */}
      <div 
        className="absolute right-0 flex items-center transition-all duration-300"
        style={{ top: '50%', transform: 'translateY(-50%)' }}
      >
        <div className={`px-3 py-1 text-xs font-black text-white rounded-l-md shadow-xl ${isUp ? 'bg-[#00a876]' : 'bg-[#e31e31]'}`}>
          {lastPrice.toFixed(asset.decimals)}
        </div>
      </div>

      {/* Dynamic Price Labels (Mocking Deriv's multi-label view) */}
      <div className="absolute right-0 top-[35%] translate-x-[-80px] flex flex-col gap-1 pointer-events-none">
        <div className="bg-white text-black text-[9px] font-black px-1.5 py-0.5 rounded-sm opacity-80">{(lastPrice + 0.05).toFixed(asset.decimals)}</div>
        <div className="bg-white text-black text-[9px] font-black px-1.5 py-0.5 rounded-sm opacity-80">{(lastPrice - 0.05).toFixed(asset.decimals)}</div>
      </div>
    </div>
  );
};

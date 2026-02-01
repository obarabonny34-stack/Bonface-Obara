
import React from 'react';
import { Position } from '../types';

interface Props {
  positions: Position[];
}

export const PositionList: React.FC<Props> = ({ positions }) => {
  return (
    <div className="h-full flex flex-col">
      <div className="px-6 py-3 border-b border-[#1e2329] flex justify-between items-center bg-[#0b0e11] sticky top-0 z-10">
        <h3 className="font-bold text-xs uppercase tracking-widest text-gray-500">Position History</h3>
        <div className="flex gap-4">
          <span className="text-xs text-gray-400">Total: {positions.length}</span>
          <span className="text-xs text-green-500 font-bold">Win rate: {positions.length > 0 ? ((positions.filter(p => (p.pnl || 0) > 0).length / positions.length) * 100).toFixed(0) : 0}%</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-left">
          <thead className="bg-[#1e2329]/50 text-[10px] uppercase font-bold text-gray-500 sticky top-0">
            <tr>
              <th className="px-6 py-2">Asset</th>
              <th className="px-6 py-2">Type</th>
              <th className="px-6 py-2">Entry Price</th>
              <th className="px-6 py-2">Stake</th>
              <th className="px-6 py-2">Outcome</th>
              <th className="px-6 py-2 text-right">PnL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e2329]">
            {positions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-600 italic text-sm">
                  No positions to display. Start trading to see history.
                </td>
              </tr>
            ) : (
              positions.map((p) => (
                <tr key={p.id} className="text-sm hover:bg-[#1e2329]/30 transition-colors">
                  <td className="px-6 py-3 font-medium text-white">{p.assetId.toUpperCase()}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.type === 'BUY' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                      {p.type}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-gray-400">{p.entryPrice.toFixed(4)}</td>
                  <td className="px-6 py-3 font-mono">${p.stake.toFixed(2)}</td>
                  <td className="px-6 py-3">
                    {p.status === 'OPEN' ? (
                      <span className="flex items-center gap-2 text-blue-400 animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                        Active
                      </span>
                    ) : (
                      <span className={p.pnl! > 0 ? 'text-green-500' : 'text-red-500'}>
                        {p.pnl! > 0 ? 'Profit' : 'Loss'}
                      </span>
                    )}
                  </td>
                  <td className={`px-6 py-3 text-right font-bold ${p.status === 'OPEN' ? 'text-gray-600' : (p.pnl! > 0 ? 'text-green-500' : 'text-red-500')}`}>
                    {p.status === 'OPEN' ? '---' : `${p.pnl! > 0 ? '+' : ''}${p.pnl!.toFixed(2)}`}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

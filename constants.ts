
import { Asset, AssetType } from './types';

export const ASSETS: Asset[] = [
  // Standard Volatility Indices
  { id: 'v10', name: 'Volatility 10 Index', symbol: 'R_10', type: AssetType.VOLATILITY, price: 0, change: 0, decimals: 3 },
  { id: 'v25', name: 'Volatility 25 Index', symbol: 'R_25', type: AssetType.VOLATILITY, price: 0, change: 0, decimals: 3 },
  { id: 'v50', name: 'Volatility 50 Index', symbol: 'R_50', type: AssetType.VOLATILITY, price: 0, change: 0, decimals: 4 },
  { id: 'v75', name: 'Volatility 75 Index', symbol: 'R_75', type: AssetType.VOLATILITY, price: 0, change: 0, decimals: 4 },
  { id: 'v100', name: 'Volatility 100 Index', symbol: 'R_100', type: AssetType.VOLATILITY, price: 0, change: 0, decimals: 2 },
  
  // 1-Second Volatility Indices
  { id: 'v10_1s', name: 'Volatility 10 (1s) Index', symbol: '1HZ10V', type: AssetType.VOLATILITY_1S, price: 0, change: 0, decimals: 3 },
  { id: 'v25_1s', name: 'Volatility 25 (1s) Index', symbol: '1HZ25V', type: AssetType.VOLATILITY_1S, price: 0, change: 0, decimals: 3 },
  { id: 'v50_1s', name: 'Volatility 50 (1s) Index', symbol: '1HZ50V', type: AssetType.VOLATILITY_1S, price: 0, change: 0, decimals: 4 },
  { id: 'v75_1s', name: 'Volatility 75 (1s) Index', symbol: '1HZ75V', type: AssetType.VOLATILITY_1S, price: 0, change: 0, decimals: 4 },
  { id: 'v100_1s', name: 'Volatility 100 (1s) Index', symbol: '1HZ100V', type: AssetType.VOLATILITY_1S, price: 0, change: 0, decimals: 2 },
  
  { id: 'eurusd', name: 'EUR/USD', symbol: 'frxEURUSD', type: AssetType.FOREX, price: 0, change: 0, decimals: 5 },
  { id: 'btcusd', name: 'Bitcoin / USD', symbol: 'cryBTCUSD', type: AssetType.CRYPTO, price: 0, change: 0, decimals: 2 },
];

export const TRADE_TYPES = [
  { id: 'rise_fall', name: 'Rise/Fall', icon: '📈', modes: ['DTrader', 'Binary'] },
  { id: 'matches_differs', name: 'Matches/Differs', icon: '🎯', modes: ['Binary'] },
  { id: 'even_odd', name: 'Even/Odd', icon: '🔢', modes: ['Binary'] },
  { id: 'over_under', name: 'Over/Under', icon: '↔️', modes: ['Binary'] },
];

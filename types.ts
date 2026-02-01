
export enum AssetType {
  VOLATILITY = 'Volatility',
  VOLATILITY_1S = 'Volatility (1s)',
  FOREX = 'Forex',
  CRYPTO = 'Crypto',
  COMMODITY = 'Commodity'
}

export enum TradingMode {
  DTRADER = 'DTrader',
  BINARY = 'Binary'
}

export interface DerivAccount {
  appId: string;
  apiToken: string;
  isDemo: boolean;
  rememberMe?: boolean;
}

export interface Asset {
  id: string;
  name: string;
  symbol: string;
  type: AssetType;
  price: number;
  change: number;
  decimals: number;
}

export interface Candlestick {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface Position {
  id: string;
  assetId: string;
  type: string;
  entryPrice: number;
  stake: number;
  startTime: number;
  duration: number;
  durationUnit: 's' | 't';
  status: 'OPEN' | 'CLOSED';
  pnl?: number;
  prediction?: number;
  barrier?: number;
}

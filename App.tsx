
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { AssetSelector } from './components/AssetSelector';
import { TradingChart } from './components/TradingChart';
import { TradePanel } from './components/TradePanel';
import { PositionList } from './components/PositionList';
import { AIAssistant } from './components/AIAssistant';
import { LiveVoiceCoach } from './components/LiveVoiceCoach';
import { LoginModal } from './components/LoginModal';
import { ASSETS } from './constants';
import { Asset, Candlestick, Position, TradingMode, DerivAccount } from './types';

const App: React.FC = () => {
  const [account, setAccount] = useState<DerivAccount | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<Asset>(ASSETS[0]);
  const [candles, setCandles] = useState<Candlestick[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [balance, setBalance] = useState(0.00);
  const [currency, setCurrency] = useState('USD');
  const [isAiCoachVisible, setIsAiCoachVisible] = useState(false);
  const [tradingMode, setTradingMode] = useState<TradingMode>(TradingMode.DTRADER);
  const [isConnected, setIsConnected] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  
  const [digitFrequencies, setDigitFrequencies] = useState<number[]>(new Array(10).fill(10));
  const tickHistory = useRef<number[]>([]);
  const socketRef = useRef<WebSocket | null>(null);

  const getLastDigit = (price: number, decimals: number) => {
    const fixed = price.toFixed(decimals);
    return parseInt(fixed.charAt(fixed.length - 1), 10);
  };

  const updateStats = useCallback(() => {
    const counts = new Array(10).fill(0);
    tickHistory.current.forEach(d => counts[d]++);
    const total = tickHistory.current.length || 1;
    setDigitFrequencies(counts.map(c => (c / total) * 100));
  }, []);

  const sendToSocket = (data: any) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(data));
    }
  };

  // Main Socket Effect
  useEffect(() => {
    if (!account) return;

    const wsUrl = `wss://ws.binaryws.com/websockets/v3?app_id=${account.appId}`;
    const ws = new WebSocket(wsUrl);
    socketRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      ws.send(JSON.stringify({ authorize: account.apiToken }));
    };

    ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      if (data.error) {
        console.error("Deriv API Error:", data.error.message);
        return;
      }

      switch (data.msg_type) {
        case 'authorize':
          setIsAuthorized(true);
          ws.send(JSON.stringify({ balance: 1, subscribe: 1 }));
          // Fetch initial candles for the current asset immediately after authorization
          ws.send(JSON.stringify({
            ticks_history: selectedAsset.symbol,
            adjust_start_time: 1,
            count: 100,
            end: 'latest',
            start: 1,
            style: 'candles',
            subscribe: 1
          }));
          break;

        case 'balance':
          setBalance(data.balance.balance);
          setCurrency(data.balance.currency);
          break;

        case 'candles':
          if (data.candles) {
            const initialCandles = data.candles.map((c: any) => ({
              time: c.epoch,
              open: parseFloat(c.open),
              high: parseFloat(c.high),
              low: parseFloat(c.low),
              close: parseFloat(c.close)
            }));
            setCandles(initialCandles);
          }
          break;

        case 'ohlc':
          const ohlc = data.ohlc;
          setCandles(prev => {
            const last = prev[prev.length - 1];
            if (last && last.time === ohlc.open_time) {
              const updated = [...prev];
              updated[updated.length - 1] = {
                time: ohlc.open_time,
                open: parseFloat(ohlc.open),
                high: parseFloat(ohlc.high),
                low: parseFloat(ohlc.low),
                close: parseFloat(ohlc.close)
              };
              return updated;
            } else {
              return [...prev, {
                time: ohlc.open_time,
                open: parseFloat(ohlc.open),
                high: parseFloat(ohlc.high),
                low: parseFloat(ohlc.low),
                close: parseFloat(ohlc.close)
              }].slice(-100);
            }
          });
          break;

        case 'tick':
          const tick = data.tick;
          const price = tick.quote;
          const lDigit = getLastDigit(price, selectedAsset.decimals);
          
          tickHistory.current = [...tickHistory.current.slice(-999), lDigit];
          updateStats();

          setCandles(prev => {
            const last = prev[prev.length - 1];
            if (last) {
              const updated = [...prev];
              updated[updated.length - 1] = {
                ...last,
                close: price,
                high: Math.max(last.high, price),
                low: Math.min(last.low, price)
              };
              return updated;
            }
            return prev;
          });
          break;

        case 'buy':
          sendToSocket({ balance: 1 });
          break;
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      setIsAuthorized(false);
    };
    return () => ws.close();
  }, [account, updateStats]);

  // Handle Asset Swapping
  useEffect(() => {
    if (!isAuthorized) return;
    
    // Clear subscriptions and chart
    sendToSocket({ forget_all: 'ticks' });
    sendToSocket({ forget_all: 'ohlc' });
    setCandles([]);
    
    // Subscribe to new asset
    sendToSocket({
      ticks_history: selectedAsset.symbol,
      adjust_start_time: 1,
      count: 100,
      end: 'latest',
      start: 1,
      style: 'candles',
      subscribe: 1
    });
  }, [selectedAsset.symbol, isAuthorized]);

  const handleLogin = (acc: DerivAccount) => {
    setAccount(acc);
    localStorage.setItem('deriv_session', JSON.stringify(acc));
  };

  const handleLogout = () => {
    setAccount(null);
    localStorage.removeItem('deriv_session');
    localStorage.removeItem('deriv_persistent_session');
    if (socketRef.current) socketRef.current.close();
  };

  const handlePlaceTrade = (params: Partial<Position>) => {
    if (!isAuthorized) return;

    const stake = params.stake || 10;
    const duration = params.duration || 5;
    const type = params.type?.toUpperCase() || "";

    let contract_type = "CALL";
    if (type.includes('FALL') || type.includes('SELL')) contract_type = "PUT";
    if (type.includes('MATCHES')) contract_type = "DIGITMATCH";
    if (type.includes('DIFFERS')) contract_type = "DIGITDIFF";
    if (type.includes('EVEN')) contract_type = "DIGITEVEN";
    if (type.includes('ODD')) contract_type = "DIGITODD";
    if (type.includes('OVER')) contract_type = "DIGITOVER";
    if (type.includes('UNDER')) contract_type = "DIGITUNDER";

    sendToSocket({
      buy: 1,
      price: stake,
      parameters: {
        amount: stake,
        basis: "stake",
        contract_type: contract_type,
        currency: currency,
        duration: duration,
        duration_unit: tradingMode === TradingMode.BINARY ? 't' : 'm',
        symbol: selectedAsset.symbol,
        barrier: params.prediction?.toString()
      }
    });
  };

  const lastPrice = candles[candles.length - 1]?.close || 0;
  const currentLastDigit = getLastDigit(lastPrice, selectedAsset.decimals);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0b0e11] text-gray-200">
      {!account && <LoginModal onLogin={handleLogin} />}
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-[#1e2329] flex items-center justify-between px-6 bg-[#0b0e11] z-30 shadow-md">
          <div className="flex items-center gap-6">
            <AssetSelector selected={selectedAsset} onSelect={setSelectedAsset} />
            <div className="flex bg-[#1e2329] rounded-lg p-1 border border-[#2b3139]">
              <button 
                onClick={() => setTradingMode(TradingMode.DTRADER)}
                className={`px-4 py-1.5 rounded-md text-[10px] font-black tracking-widest transition-all ${tradingMode === TradingMode.DTRADER ? 'bg-[#ff444f] text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
              >DTRADER</button>
              <button 
                onClick={() => setTradingMode(TradingMode.BINARY)}
                className={`px-4 py-1.5 rounded-md text-[10px] font-black tracking-widest transition-all ${tradingMode === TradingMode.BINARY ? 'bg-[#ff444f] text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
              >BINARY</button>
            </div>
            <div className="h-8 w-px bg-gray-800"></div>
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-500 uppercase font-bold tracking-tighter">Spot Price</span>
              <div className="flex items-center gap-2">
                <span className={`text-xl font-mono font-bold tracking-wider transition-colors duration-300 ${candles[candles.length-1]?.close > (candles[candles.length-2]?.close || 0) ? 'text-green-400' : 'text-red-400'}`}>
                  {lastPrice.toFixed(selectedAsset.decimals)}
                </span>
                <span className="px-2 py-0.5 bg-blue-600/20 text-blue-400 text-[10px] font-black rounded border border-blue-600/30">L: {currentLastDigit}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
             <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isAuthorized ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">{isAuthorized ? 'Live' : 'Offline'}</span>
             </div>
             <button 
               onClick={() => setIsAiCoachVisible(!isAiCoachVisible)}
               className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${isAiCoachVisible ? 'bg-blue-600 text-white shadow-lg' : 'bg-[#2b3139] hover:bg-[#323a45]'}`}
             >
                <span className="text-lg">🤖</span> AI Analyst
             </button>
             <div className="h-8 w-px bg-gray-700"></div>
             <div className="flex flex-col items-end">
               <span className="text-[10px] text-gray-500 uppercase font-black tracking-tighter">{account?.isDemo ? 'Demo' : 'Real'} Balance</span>
               <span className="text-lg font-black text-white tracking-tight">{currency} {balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
             </div>
             <button onClick={handleLogout} className="p-2 text-gray-600 hover:text-red-500 transition-colors" title="Logout">🚪</button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col">
            <div className="flex-1 relative bg-[#0b0e11]">
              <TradingChart candles={candles} asset={selectedAsset} mode={tradingMode} />
            </div>
            <div className="h-1/3 border-t border-[#1e2329] bg-[#0b0e11] overflow-hidden shadow-inner">
              <PositionList positions={positions} />
            </div>
          </div>
          <aside className="w-[380px] border-l border-[#1e2329] bg-[#161a1e] flex flex-col z-20 shadow-2xl">
            <TradePanel 
              onTrade={handlePlaceTrade} 
              balance={balance} 
              currentPrice={lastPrice} 
              mode={tradingMode}
              digitStats={digitFrequencies}
              asset={selectedAsset}
            />
            {isAiCoachVisible && (
              <div className="flex-1 overflow-y-auto p-4 border-t border-[#1e2329] bg-[#12161c]/50">
                <AIAssistant candles={candles} asset={selectedAsset} />
              </div>
            )}
          </aside>
        </div>
      </main>
      <LiveVoiceCoach />
    </div>
  );
};

export default App;

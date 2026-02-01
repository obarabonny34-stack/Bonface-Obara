
import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Candlestick, Asset } from '../types';

interface Props {
  candles: Candlestick[];
  asset: Asset;
}

export const AIAssistant: React.FC<Props> = ({ candles, asset }) => {
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const analyzeMarket = async () => {
    if (candles.length < 10) return;
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Analyze this trading data for ${asset.name} and provide a market sentiment report.
        Last 10 OHLC points: ${JSON.stringify(candles.slice(-10).map(c => ({ o: c.open, h: c.high, l: c.low, c: c.close })))}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sentiment: { type: Type.STRING, description: 'BULLISH, BEARISH, or NEUTRAL' },
              confidence: { type: Type.NUMBER },
              strategy: { type: Type.STRING },
              indicators: {
                type: Type.OBJECT,
                properties: {
                  trend: { type: Type.STRING },
                  volatility: { type: Type.STRING }
                },
                required: ['trend', 'volatility']
              }
            },
            required: ['sentiment', 'confidence', 'strategy', 'indicators']
          }
        }
      });

      const data = JSON.parse(response.text);
      setAnalysis(data);
    } catch (error) {
      console.error("AI Analysis failed", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
        analyzeMarket();
    }, 1000);
    return () => clearTimeout(timer);
  }, [asset.id]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-xs text-gray-500 font-medium">Scanning Market Patterns...</p>
    </div>
  );

  if (!analysis) return null;

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">AI Strategist</h4>
        <div className={`px-2 py-0.5 rounded text-[10px] font-bold ${analysis.sentiment === 'BULLISH' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
          {analysis.sentiment}
        </div>
      </div>

      <div className="p-4 bg-blue-600/10 border border-blue-600/20 rounded-xl space-y-3">
         <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-blue-400">Confidence Score</span>
            <span className="text-sm font-bold text-white">{Math.round(analysis.confidence * 100)}%</span>
         </div>
         <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full transition-all duration-1000" style={{ width: `${analysis.confidence * 100}%` }}></div>
         </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Trend</span>
          <span className="text-gray-200">{analysis.indicators.trend}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Volatility</span>
          <span className="text-gray-200">{analysis.indicators.volatility}</span>
        </div>
      </div>

      <div className="p-3 bg-gray-900 rounded-lg">
        <p className="text-xs leading-relaxed text-gray-400">
          <span className="text-white font-bold block mb-1">Recommended Strategy:</span>
          {analysis.strategy}
        </p>
      </div>

      <button 
        onClick={analyzeMarket}
        className="w-full py-2 text-[10px] font-bold text-blue-500 hover:text-blue-400 transition-colors uppercase tracking-widest"
      >
        Refresh Analysis
      </button>
    </div>
  );
};

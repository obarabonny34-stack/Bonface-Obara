
import React from 'react';

export const Sidebar: React.FC = () => {
  const items = [
    { icon: '📊', label: 'Trade', active: true },
    { icon: '💼', label: 'Portfolio' },
    { icon: '📉', label: 'Analysis' },
    { icon: '⚙️', label: 'Settings' },
    { icon: '❓', label: 'Support' },
  ];

  return (
    <aside className="w-16 flex flex-col items-center py-4 bg-[#12161c] border-r border-[#1e2329]">
      <div className="mb-8 p-2 bg-red-600 rounded-lg text-white font-bold text-xl">D</div>
      <nav className="flex flex-col gap-6">
        {items.map((item, idx) => (
          <button
            key={idx}
            className={`p-3 rounded-xl transition-all group relative ${item.active ? 'bg-blue-600/20 text-blue-500' : 'text-gray-500 hover:bg-gray-800 hover:text-white'}`}
            title={item.label}
          >
            <span className="text-2xl">{item.icon}</span>
            <div className="absolute left-16 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
              {item.label}
            </div>
          </button>
        ))}
      </nav>
      <div className="mt-auto">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500"></div>
      </div>
    </aside>
  );
};

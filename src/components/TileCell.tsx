import React from 'react';

interface TileCellProps {
  value: number;
}

const TILE_CONFIG: Record<
  number,
  { bg: string; text: string; shadow?: string }
> = {
  2: { bg: '#eee4da', text: '#776e65' },
  4: { bg: '#ede0c8', text: '#776e65' },
  8: { bg: '#f2b179', text: '#f9f6f2' },
  16: { bg: '#f59563', text: '#f9f6f2' },
  32: { bg: '#f67c5f', text: '#f9f6f2' },
  64: { bg: '#f65e3b', text: '#f9f6f2' },
  128: { bg: '#edcf72', text: '#f9f6f2', shadow: '0 0 10px rgba(243, 215, 116, 0.45)' },
  256: { bg: '#edcc61', text: '#f9f6f2', shadow: '0 0 12px rgba(243, 215, 116, 0.55)' },
  512: { bg: '#edc850', text: '#f9f6f2', shadow: '0 0 14px rgba(243, 215, 116, 0.65)' },
  1024: { bg: '#edc53f', text: '#f9f6f2', shadow: '0 0 16px rgba(243, 215, 116, 0.75)' },
  2048: { bg: '#edc22e', text: '#f9f6f2', shadow: '0 0 22px rgba(243, 215, 116, 0.9)' },
};

export const TileCell: React.FC<TileCellProps> = ({ value }) => {
  if (value === 0) {
    return (
      <div
        className="w-full h-full rounded-md flex items-center justify-center transition-all duration-100"
        style={{ backgroundColor: 'rgba(238, 228, 218, 0.35)' }}
      />
    );
  }

  const config = TILE_CONFIG[value] || {
    bg: '#3c3a32',
    text: '#f9f6f2',
    shadow: '0 0 20px rgba(60, 58, 50, 0.8)',
  };

  // 根據數字長度自適應字體大小
  const getFontSizeClass = () => {
    if (value >= 10000) return 'text-lg sm:text-xl';
    if (value >= 1000) return 'text-xl sm:text-2xl';
    if (value >= 100) return 'text-2xl sm:text-3xl';
    return 'text-3xl sm:text-4xl';
  };

  return (
    <div
      id={`tile-${value}`}
      className={`w-full h-full rounded-md flex items-center justify-center font-bold select-none transition-transform duration-100 animate-in fade-in zoom-in-75 ${getFontSizeClass()}`}
      style={{
        backgroundColor: config.bg,
        color: config.text,
        boxShadow: config.shadow || 'none',
      }}
    >
      {value}
    </div>
  );
};

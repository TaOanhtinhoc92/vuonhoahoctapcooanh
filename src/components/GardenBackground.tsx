import React from 'react';

export const GardenBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
    >
      {/* 1. Cheerful Sky to Soft Meadow Gradient Backdrop */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-100/90 via-amber-50/60 to-emerald-50/80" />

      {/* 2. Gentle Sunshine Glow in Top Corner */}
      <div className="absolute -top-16 -right-16 w-80 h-80 rounded-full bg-gradient-to-br from-yellow-300/40 via-amber-200/25 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute top-5 right-8 hidden md:flex items-center gap-2 opacity-85 select-none">
        <span className="text-4xl animate-[gentle-sway_6s_ease-in-out_infinite] filter drop-shadow-sm">☀️</span>
        <span className="text-xs font-black tracking-wide text-amber-700/70 bg-yellow-100/70 px-2 py-0.5 rounded-full border border-yellow-200/60">
          Vườn hoa rực rỡ
        </span>
      </div>

      {/* 3. Floating Clouds */}
      <div className="absolute top-8 left-[6%] opacity-70 animate-[float-drift_40s_linear_infinite]">
        <svg className="w-32 h-16 text-white fill-current filter drop-shadow-sm" viewBox="0 0 100 50">
          <path d="M20 35 Q15 35 15 28 Q15 20 25 20 Q30 12 42 15 Q50 8 62 14 Q75 12 78 22 Q88 24 85 35 Z" />
        </svg>
      </div>

      <div className="absolute top-20 right-[15%] opacity-60 animate-[float-drift-reverse_50s_linear_infinite]">
        <svg className="w-40 h-20 text-white/90 fill-current filter drop-shadow-sm" viewBox="0 0 100 50">
          <path d="M20 35 Q15 35 15 28 Q15 20 25 20 Q30 12 42 15 Q50 8 62 14 Q75 12 78 22 Q88 24 85 35 Z" />
        </svg>
      </div>

      {/* 4. Whimsical Fluttering Butterflies & Honeybee */}
      <div className="absolute top-1/4 left-[4%] text-3xl animate-[butterfly-flutter_14s_ease-in-out_infinite] opacity-85 filter drop-shadow-xs">
        🦋
      </div>
      <div className="absolute top-1/3 right-[5%] text-2xl animate-[butterfly-flutter-reverse_16s_ease-in-out_infinite_2s] opacity-80 filter drop-shadow-xs">
        🦋
      </div>
      <div className="absolute top-2/3 left-[10%] text-2xl animate-[butterfly-flutter_18s_ease-in-out_infinite_4s] opacity-80 filter drop-shadow-xs">
        🐝
      </div>
      <div className="absolute top-[18%] left-[48%] text-xl animate-[butterfly-flutter-reverse_20s_ease-in-out_infinite_1s] opacity-75 filter drop-shadow-xs">
        🐞
      </div>

      {/* 5. Floating Flower Petals and Sprouts */}
      <div className="absolute top-12 left-[20%] text-base opacity-60 animate-[petal-fall_22s_linear_infinite]">
        🌸
      </div>
      <div className="absolute top-24 right-[28%] text-lg opacity-55 animate-[petal-fall_26s_linear_infinite_4s]">
        🌼
      </div>
      <div className="absolute top-40 left-[40%] text-sm opacity-50 animate-[petal-fall_30s_linear_infinite_8s]">
        🌻
      </div>
      <div className="absolute top-16 right-[38%] text-base opacity-50 animate-[petal-fall_24s_linear_infinite_2s]">
        🌷
      </div>
      <div className="absolute top-64 right-[8%] text-sm opacity-45 animate-[petal-fall_28s_linear_infinite_9s]">
        🌱
      </div>
      <div className="absolute top-4 left-[65%] text-base opacity-50 animate-[petal-fall_32s_linear_infinite_6s]">
        🌺
      </div>

      {/* 6. Meadow Flowerbed along Bottom Border */}
      <div className="absolute bottom-0 left-0 right-0 h-20 md:h-24 bg-gradient-to-t from-emerald-200/60 via-emerald-100/30 to-transparent flex items-end justify-between px-3 md:px-10 pb-1.5 overflow-hidden opacity-90 border-b-4 border-emerald-500/30">
        {/* Animated cheerful flowers along the meadow fence */}
        <div className="w-full flex items-end justify-around text-2xl md:text-3xl animate-[gentle-sway_4.5s_ease-in-out_infinite]">
          <span>🌱</span>
          <span>🌼</span>
          <span>🌸</span>
          <span className="hidden sm:inline">🌷</span>
          <span>🌻</span>
          <span>🌿</span>
          <span className="hidden sm:inline">🌼</span>
          <span>🌺</span>
          <span className="hidden md:inline">🌱</span>
          <span>🌸</span>
          <span className="hidden md:inline">🌻</span>
          <span>🌷</span>
          <span className="hidden lg:inline">🌼</span>
          <span>🌿</span>
          <span className="hidden lg:inline">🌸</span>
          <span>🌱</span>
          <span>🌻</span>
          <span className="hidden sm:inline">🌺</span>
          <span>🌼</span>
          <span>🌱</span>
        </div>
      </div>
    </div>
  );
};

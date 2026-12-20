import React, { useState } from 'react';
import { FlowerStage } from '../types';
import { sound } from '../utils/audio';
import { STAGE_DESCRIPTIONS } from '../utils/flowerProgress';
import { Droplets, Heart, Sparkles, AlertCircle } from 'lucide-react';

interface FlowerPotProps {
  stage: FlowerStage;
  isWilted?: boolean;
  studentName: string;
  className: string;
  flowerColor?: 'sunflower' | 'lotus' | 'rose' | 'sky' | 'orchid';
  completedWeeksCount?: number;
  totalWeeks?: number;
  interactiveWatering?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const FlowerPot: React.FC<FlowerPotProps> = ({
  stage,
  isWilted = false,
  studentName,
  className,
  flowerColor = 'sunflower',
  completedWeeksCount = 0,
  totalWeeks = 35,
  interactiveWatering = true,
  size = 'md',
}) => {
  const [isWatering, setIsWatering] = useState(false);
  const [showLove, setShowLove] = useState(false);

  const handleWater = () => {
    if (isWatering) return;
    setIsWatering(true);
    sound.playWatering();
    setTimeout(() => {
      setIsWatering(false);
      setShowLove(true);
      setTimeout(() => setShowLove(false), 1500);
    }, 1200);
  };

  // Color schemes
  const colorMap = {
    sunflower: {
      primary: '#FBBF24', // Amber
      secondary: '#F59E0B',
      center: '#78350F',
      accent: '#FEF3C7',
    },
    lotus: {
      primary: '#F472B6', // Pink
      secondary: '#EC4899',
      center: '#FDE047',
      accent: '#FCE7F3',
    },
    rose: {
      primary: '#F87171', // Red
      secondary: '#EF4444',
      center: '#FDE68A',
      accent: '#FEE2E2',
    },
    sky: {
      primary: '#38BDF8', // Cyan/Sky
      secondary: '#0284C7',
      center: '#FEF08A',
      accent: '#E0F2FE',
    },
    orchid: {
      primary: '#C084FC', // Purple
      secondary: '#9333EA',
      center: '#FEF08A',
      accent: '#F3E8FF',
    },
  };

  const colors = colorMap[flowerColor] || colorMap.sunflower;
  const stageInfo = STAGE_DESCRIPTIONS[stage] || STAGE_DESCRIPTIONS[1];

  // Sizing
  const svgDimensions = size === 'sm' ? 'w-44 h-48' : size === 'lg' ? 'w-72 h-80' : 'w-56 h-64';

  // Leaf gradients depending on healthy vs wilted
  const leafFill = isWilted ? 'url(#wiltedLeafGrad)' : 'url(#leafGrad)';
  const leafStroke = isWilted ? '#78350F' : '#15803D';
  const stemStroke = isWilted ? '#854D0E' : '#15803D';

  return (
    <div className="flex flex-col items-center select-none text-center">
      {/* Visual Canvas Area */}
      <div className="relative group">
        {/* Animated Water droplets if watering */}
        {isWatering && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none animate-bounce">
            <Droplets className="w-8 h-8 text-sky-400 fill-sky-300 animate-pulse" />
            <div className="flex gap-1 mt-1">
              <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping delay-75" />
              <span className="w-2 h-2 rounded-full bg-sky-300 animate-ping delay-150" />
            </div>
          </div>
        )}

        {/* Love heart popup */}
        {showLove && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 px-3 py-1 bg-white/95 rounded-full shadow-lg border border-pink-200 text-pink-600 text-xs font-bold animate-bounce">
            <Heart className="w-4 h-4 fill-pink-500 text-pink-500" />
            <span>Cảm ơn em đã tưới nước cho hoa!</span>
          </div>
        )}

        <svg
          viewBox="0 0 300 340"
          className={`${svgDimensions} transition-transform duration-300 group-hover:scale-105`}
        >
          <defs>
            {/* Pot Gradient */}
            <linearGradient id="potGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="50%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#9A3412" />
            </linearGradient>

            {/* Soil Gradient */}
            <linearGradient id="soilGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isWilted ? '#854D0E' : '#78350F'} />
              <stop offset="100%" stopColor={isWilted ? '#543007' : '#451A03'} />
            </linearGradient>

            {/* Healthy Leaf Gradient */}
            <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>

            {/* Wilted Leaf Gradient */}
            <linearGradient id="wiltedLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#CA8A04" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>

            {/* Soft Glow */}
            <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Golden Sunburst Aura for Stage 15 */}
          {stage === 15 && !isWilted && (
            <circle cx="150" cy="100" r="85" fill="#FEF08A" opacity="0.5" filter="url(#softGlow)" />
          )}

          {/* ============================================================= */}
          {/* PLANT GRAPHICS: 15 STAGES WITH WILTED VARIATIONS              */}
          {/* ============================================================= */}

          {/* STAGE 1: HẠT GIỐNG TRONG ĐẤT */}
          {stage === 1 && (
            <g>
              <ellipse cx="150" cy="225" rx="14" ry="10" fill={isWilted ? '#92400E' : '#B45309'} stroke="#78350F" strokeWidth="2" />
              <path d="M142,223 C145,216 155,216 158,223" stroke="#FDE68A" strokeWidth="2" fill="none" />
              <circle cx="147" cy="225" r="1.5" fill="#451A03" />
              <circle cx="153" cy="225" r="1.5" fill="#451A03" />
              {isWilted ? (
                <path d="M148,229 Q150,227 152,229" stroke="#451A03" strokeWidth="1" fill="none" />
              ) : (
                <path d="M148,227 Q150,230 152,227" stroke="#451A03" strokeWidth="1" fill="none" />
              )}
            </g>
          )}

          {/* STAGE 2: MẦM NON NHÚ LÊN */}
          {stage === 2 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q145,200 142,192' : 'M150,225 Q149,195 150,185'}
                stroke={stemStroke}
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d={isWilted ? 'M142,192 Q132,190 128,198 Q136,202 142,192' : 'M150,187 Q138,180 134,185 Q140,192 150,187'}
                fill={leafFill}
                stroke={leafStroke}
                strokeWidth="1"
              />
              <circle cx={isWilted ? '142' : '150'} cy={isWilted ? '190' : '184'} r="3.5" fill={isWilted ? '#EAB308' : '#86EFAC'} />
            </g>
          )}

          {/* STAGE 3: HAI LÁ MẦM XINH */}
          {stage === 3 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q146,190 144,175' : 'M150,225 Q150,190 150,172'}
                stroke={stemStroke}
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
              {/* Left Leaf */}
              <path
                d={isWilted ? 'M144,178 Q128,180 122,192 Q132,196 144,178' : 'M150,178 Q130,165 124,172 Q132,185 150,178'}
                fill={leafFill}
                stroke={leafStroke}
                strokeWidth="1.2"
              />
              {/* Right Leaf */}
              <path
                d={isWilted ? 'M144,176 Q158,178 162,190 Q152,194 144,176' : 'M150,176 Q170,163 176,170 Q168,183 150,176'}
                fill={leafFill}
                stroke={leafStroke}
                strokeWidth="1.2"
              />
              <circle cx={isWilted ? '144' : '150'} cy={isWilted ? '174' : '170'} r="4" fill={isWilted ? '#EAB308' : '#86EFAC'} />
            </g>
          )}

          {/* STAGE 4: CÂY CON 4 LÁ */}
          {stage === 4 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q145,180 142,152' : 'M150,225 Q150,175 150,148'}
                stroke={stemStroke}
                strokeWidth="5.5"
                strokeLinecap="round"
                fill="none"
              />
              {/* Lower Tier */}
              <path d={isWilted ? 'M146,195 Q125,200 118,212 Q130,216 146,195' : 'M150,195 Q128,185 120,192 Q132,204 150,195'} fill={leafFill} stroke={leafStroke} strokeWidth="1.2" />
              <path d={isWilted ? 'M146,190 Q165,195 172,208 Q160,212 146,190' : 'M150,190 Q172,180 180,187 Q168,200 150,190'} fill={leafFill} stroke={leafStroke} strokeWidth="1.2" />
              {/* Upper Tier */}
              <path d={isWilted ? 'M142,165 Q128,168 122,180 Q134,182 142,165' : 'M150,165 Q132,150 126,156 Q135,170 150,165'} fill={leafFill} stroke={leafStroke} strokeWidth="1.2" />
              <path d={isWilted ? 'M142,162 Q156,165 162,177 Q150,180 142,162' : 'M150,162 Q168,147 174,153 Q165,167 150,162'} fill={leafFill} stroke={leafStroke} strokeWidth="1.2" />
              <circle cx={isWilted ? '142' : '150'} cy={isWilted ? '150' : '146'} r="4.5" fill={isWilted ? '#EAB308' : '#86EFAC'} />
            </g>
          )}

          {/* STAGE 5: CÂY NON XANH TỐT (Thêm nhánh & lá non) */}
          {stage === 5 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q144,170 140,135' : 'M150,225 Q150,165 150,130'}
                stroke={stemStroke}
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <path d={isWilted ? 'M146,195 Q122,200 115,214 Q128,218 146,195' : 'M150,195 Q122,185 114,194 Q128,208 150,195'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M146,190 Q168,196 175,210 Q162,214 146,190' : 'M150,190 Q178,180 186,189 Q172,203 150,190'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M143,165 Q124,168 118,182 Q130,184 143,165' : 'M150,165 Q126,150 120,158 Q132,172 150,165'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M143,160 Q160,164 168,178 Q155,180 143,160' : 'M150,160 Q174,145 180,153 Q168,167 150,160'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M140,140 Q130,142 126,152 Q134,154 140,140' : 'M150,140 Q138,130 132,135 Q140,146 150,140'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M140,138 Q150,140 154,150 Q146,152 140,138' : 'M150,138 Q162,128 168,133 Q160,144 150,138'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <circle cx={isWilted ? '140' : '150'} cy={isWilted ? '133' : '128'} r="5" fill={isWilted ? '#EAB308' : '#86EFAC'} />
            </g>
          )}

          {/* STAGE 6: TÁN LÁ SUM SUÊ (Tán lá lớn vững chắc) */}
          {stage === 6 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q144,160 138,122' : 'M150,225 Q149,155 150,118'}
                stroke={stemStroke}
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              <path d={isWilted ? 'M146,198 Q118,206 108,220 Q122,225 146,198' : 'M150,198 Q115,188 106,198 Q122,215 150,198'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M146,192 Q174,200 184,214 Q170,220 146,192' : 'M150,192 Q185,182 194,192 Q178,210 150,192'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M142,165 Q118,172 110,186 Q124,190 142,165' : 'M150,165 Q120,150 112,160 Q126,176 150,165'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M142,160 Q166,168 174,182 Q160,186 142,160' : 'M150,160 Q180,145 188,155 Q174,171 150,160'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M139,138 Q124,142 118,154 Q128,157 139,138' : 'M150,138 Q132,124 125,130 Q135,145 150,138'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M139,134 Q154,138 160,150 Q150,153 139,134' : 'M150,134 Q168,120 175,126 Q165,141 150,134'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <circle cx={isWilted ? '138' : '150'} cy={isWilted ? '120' : '116'} r="6.5" fill={isWilted ? '#EAB308' : '#4ADE80'} />
            </g>
          )}

          {/* STAGE 7: NHÚ CHỒI BÚP HOA (Có búp xanh nhỏ xuất hiện) */}
          {stage === 7 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q144,155 135,115' : 'M150,225 Q149,150 150,110'}
                stroke={stemStroke}
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              <path d={isWilted ? 'M145,190 Q118,198 110,212 Q124,216 145,190' : 'M150,190 Q118,180 110,192 Q125,208 150,190'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M145,185 Q172,192 180,206 Q166,212 145,185' : 'M150,185 Q182,175 190,187 Q175,203 150,185'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M140,150 Q120,156 114,170 Q126,173 140,150' : 'M150,150 Q124,136 118,145 Q130,160 150,150'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d={isWilted ? 'M140,145 Q160,152 166,166 Q154,170 140,145' : 'M150,145 Q176,131 182,140 Q170,155 150,145'} fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              {/* Bud Calyx */}
              <path d={isWilted ? 'M128,118 Q132,108 136,112 Q140,108 144,118 Z' : 'M142,112 Q146,102 150,106 Q154,102 158,112 Z'} fill={isWilted ? '#A16207' : '#16A34A'} />
              {/* Little Bud */}
              <circle cx={isWilted ? '136' : '150'} cy={isWilted ? '108' : '103'} r="7.5" fill={isWilted ? '#CA8A04' : colors.primary} stroke={colors.secondary} strokeWidth="1.5" />
            </g>
          )}

          {/* STAGE 8: BÚP HOA ĐÓN NẮNG (Búp hoa lớn dần, đài hoa mở rộng) */}
          {stage === 8 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q144,155 133,112' : 'M150,225 Q149,150 150,108'}
                stroke={stemStroke}
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M150,185 Q118,175 110,188 Q125,203 150,185" fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d="M150,180 Q182,170 190,183 Q175,198 150,180" fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d="M150,145 Q125,132 118,140 Q130,155 150,145" fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d="M150,140 Q175,127 182,135 Q170,150 150,140" fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              {/* Calyx & Bud */}
              <g transform={isWilted ? 'translate(133, 110) rotate(20)' : 'translate(150, 105)'}>
                <path d="M-10,6 Q-4,-6 0,-2 Q4,-6 10,6 Z" fill={isWilted ? '#A16207' : '#16A34A'} />
                <ellipse cx="0" cy="-10" rx="10.5" ry="14" fill={isWilted ? '#CA8A04' : colors.primary} stroke={colors.secondary} strokeWidth="1.5" />
                <path d="M-5,-10 Q0,-18 5,-10" stroke={colors.secondary} strokeWidth="1.5" fill="none" />
              </g>
            </g>
          )}

          {/* STAGE 9: NỤ HOA CĂNG TRÒN (Nụ lớn căng bóng chuẩn bị nở) */}
          {stage === 9 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q142,150 130,108' : 'M150,225 Q148,150 150,105'}
                stroke={stemStroke}
                strokeWidth="7.5"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M150,185 Q115,175 106,190 Q122,206 150,185" fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d="M150,178 Q185,168 194,183 Q178,200 150,178" fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d="M150,145 Q122,130 115,138 Q128,155 150,145" fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d="M150,140 Q178,125 185,133 Q172,150 150,140" fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              {/* Plump Bud */}
              <g transform={isWilted ? 'translate(130, 106) rotate(25)' : 'translate(150, 102)'}>
                <path d="M-12,8 Q-5,-6 0,-2 Q5,-6 12,8 Z" fill={isWilted ? '#A16207' : '#16A34A'} />
                <ellipse cx="0" cy="-14" rx="14" ry="19" fill={isWilted ? '#CA8A04' : colors.primary} stroke={colors.secondary} strokeWidth="2" />
                <path d="M-8,-14 Q0,-24 8,-14" stroke={colors.secondary} strokeWidth="2" fill="none" />
                <path d="M-5,-4 Q0,-14 5,-4" stroke={colors.secondary} strokeWidth="1.5" fill="none" />
              </g>
            </g>
          )}

          {/* STAGE 10: CÁNH HOA HÉ MỞ (Bắt đầu hé mở 45 độ) */}
          {stage === 10 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q140,150 128,110' : 'M150,225 Q148,150 150,105'}
                stroke={stemStroke}
                strokeWidth="7.5"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M150,185 Q115,175 106,190 Q122,206 150,185" fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              <path d="M150,178 Q185,168 194,183 Q178,200 150,178" fill={leafFill} stroke={leafStroke} strokeWidth="1.5" />
              {/* Partially opening flower */}
              <g transform={isWilted ? 'translate(128, 108) rotate(25)' : 'translate(150, 102)'}>
                {[-40, -15, 15, 40].map((deg, i) => (
                  <ellipse key={i} cx="0" cy="-22" rx="11" ry="18" fill={isWilted ? '#D97706' : colors.primary} stroke={colors.secondary} strokeWidth="1.5" transform={`rotate(${deg})`} />
                ))}
                <circle cx="0" cy="-5" r="12" fill={colors.center} stroke="#451A03" strokeWidth="1.5" />
              </g>
            </g>
          )}

          {/* STAGE 11: HOA NỞ ĐÓN BÌNH MINH (Hoa nở bán phần 70%) */}
          {stage === 11 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q140,150 125,115' : 'M150,225 Q148,150 150,108'}
                stroke={stemStroke}
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M150,185 Q115,175 105,190 Q120,206 150,185" fill={leafFill} stroke={leafStroke} strokeWidth="2" />
              <path d="M150,178 Q185,168 195,183 Q180,200 150,178" fill={leafFill} stroke={leafStroke} strokeWidth="2" />
              <g transform={isWilted ? 'translate(125, 112) rotate(30)' : 'translate(150, 105)'}>
                {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                  <ellipse key={i} cx="0" cy="-28" rx="13" ry="21" fill={isWilted ? '#D97706' : colors.primary} stroke={colors.secondary} strokeWidth="1.8" transform={`rotate(${angle})`} />
                ))}
                <circle cx="0" cy="0" r="16" fill={colors.center} stroke="#451A03" strokeWidth="2" />
                <circle cx="-4" cy="-3" r="2" fill="#451A03" />
                <circle cx="4" cy="-3" r="2" fill="#451A03" />
                <path d="M-5,4 Q0,10 5,4" stroke="#451A03" strokeWidth="2" strokeLinecap="round" fill="none" />
              </g>
            </g>
          )}

          {/* STAGE 12: HOA NỞ RỘ NGÁT HƯƠNG (Nở trọn vẹn 8 cánh + mặt cười) */}
          {stage === 12 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q138,155 120,118' : 'M150,225 Q148,155 150,115'}
                stroke={stemStroke}
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M150,185 Q115,175 105,188 Q120,205 150,185" fill={leafFill} stroke={leafStroke} strokeWidth="2" />
              <path d="M150,178 Q185,168 195,181 Q180,198 150,178" fill={leafFill} stroke={leafStroke} strokeWidth="2" />
              <g transform={isWilted ? 'translate(120, 115) rotate(35)' : 'translate(150, 105)'}>
                {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                  <ellipse key={i} cx="0" cy="-34" rx="15" ry="24" fill={isWilted ? '#D97706' : colors.primary} stroke={colors.secondary} strokeWidth="2" transform={`rotate(${angle})`} />
                ))}
                <circle cx="0" cy="0" r="22" fill={colors.center} stroke="#451A03" strokeWidth="2.5" />
                {isWilted ? (
                  <g>
                    <circle cx="-6" cy="-2" r="2" fill="#451A03" />
                    <circle cx="6" cy="-2" r="2" fill="#451A03" />
                    <path d="M-6,8 Q0,2 6,8" stroke="#451A03" strokeWidth="2" strokeLinecap="round" fill="none" />
                  </g>
                ) : (
                  <g>
                    <circle cx="-6" cy="-4" r="2.5" fill="#451A03" />
                    <circle cx="6" cy="-4" r="2.5" fill="#451A03" />
                    <path d="M-8,5 Q0,14 8,5" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <circle cx="-12" cy="3" r="3.5" fill="#F43F5E" opacity="0.6" />
                    <circle cx="12" cy="3" r="3.5" fill="#F43F5E" opacity="0.6" />
                  </g>
                )}
              </g>
            </g>
          )}

          {/* STAGE 13: HOA ĐẠI ĐÓA - BƯỚM GHÉ THĂM (Thêm chú bướm xanh xinh đẹp) */}
          {stage === 13 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q138,155 120,118' : 'M150,225 Q148,155 150,112'}
                stroke={stemStroke}
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M150,185 Q110,170 100,185 Q115,208 150,185" fill={leafFill} stroke={leafStroke} strokeWidth="2" />
              <path d="M150,175 Q190,160 200,175 Q185,198 150,175" fill={leafFill} stroke={leafStroke} strokeWidth="2" />
              {/* 10 Petals */}
              <g transform={isWilted ? 'translate(120, 115) rotate(35)' : 'translate(150, 102)'}>
                {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((angle, i) => (
                  <ellipse key={i} cx="0" cy="-36" rx="16" ry="25" fill={isWilted ? '#D97706' : colors.primary} stroke={colors.secondary} strokeWidth="2" transform={`rotate(${angle})`} />
                ))}
                <circle cx="0" cy="0" r="23" fill={colors.center} stroke="#451A03" strokeWidth="2.5" />
                <circle cx="-6" cy="-4" r="2.5" fill="#451A03" />
                <circle cx="6" cy="-4" r="2.5" fill="#451A03" />
                <path d="M-8,5 Q0,14 8,5" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <circle cx="-12" cy="3" r="3.5" fill="#F43F5E" opacity="0.6" />
                <circle cx="12" cy="3" r="3.5" fill="#F43F5E" opacity="0.6" />
              </g>
              {/* Cute Fluttering Butterfly */}
              <g transform="translate(68, 65) rotate(-15)">
                <ellipse cx="-8" cy="-8" rx="10" ry="14" fill="#38BDF8" transform="rotate(-25)" opacity="0.9" />
                <ellipse cx="8" cy="-8" rx="10" ry="14" fill="#38BDF8" transform="rotate(25)" opacity="0.9" />
                <ellipse cx="-6" cy="4" rx="6" ry="9" fill="#7DD3FC" opacity="0.85" />
                <ellipse cx="6" cy="4" rx="6" ry="9" fill="#7DD3FC" opacity="0.85" />
                <path d="M0,-12 L0,8" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            </g>
          )}

          {/* STAGE 14: VƯỜN HOA RỘN RÀNG ONG BƯỚM (Thêm cả ong mật và bướm) */}
          {stage === 14 && (
            <g>
              <path
                d={isWilted ? 'M150,225 Q138,155 120,118' : 'M150,225 Q148,155 150,112'}
                stroke={stemStroke}
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M150,185 Q110,170 98,185 Q115,208 150,185" fill={leafFill} stroke={leafStroke} strokeWidth="2" />
              <path d="M150,175 Q190,160 202,175 Q185,198 150,175" fill={leafFill} stroke={leafStroke} strokeWidth="2" />
              {/* 12 Petals Double layer */}
              <g transform={isWilted ? 'translate(120, 115) rotate(35)' : 'translate(150, 100)'}>
                {[15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345].map((angle, i) => (
                  <ellipse key={`b-${i}`} cx="0" cy="-38" rx="16" ry="26" fill={isWilted ? '#B45309' : colors.secondary} stroke="#78350F" strokeWidth="1.5" transform={`rotate(${angle})`} />
                ))}
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle, i) => (
                  <ellipse key={`f-${i}`} cx="0" cy="-32" rx="14" ry="23" fill={isWilted ? '#D97706' : colors.primary} stroke={colors.secondary} strokeWidth="1.8" transform={`rotate(${angle})`} />
                ))}
                <circle cx="0" cy="0" r="24" fill={colors.center} stroke="#451A03" strokeWidth="2.5" />
                <circle cx="-7" cy="-5" r="3" fill="#451A03" />
                <circle cx="7" cy="-5" r="3" fill="#451A03" />
                <path d="M-8,6 Q0,16 8,6" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <circle cx="-13" cy="4" r="4" fill="#F43F5E" opacity="0.6" />
                <circle cx="13" cy="4" r="4" fill="#F43F5E" opacity="0.6" />
              </g>
              {/* Butterfly */}
              <g transform="translate(62, 60) rotate(-15)">
                <ellipse cx="-8" cy="-8" rx="10" ry="14" fill="#38BDF8" transform="rotate(-25)" opacity="0.9" />
                <ellipse cx="8" cy="-8" rx="10" ry="14" fill="#38BDF8" transform="rotate(25)" opacity="0.9" />
                <path d="M0,-12 L0,8" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
              </g>
              {/* Cute Bee */}
              <g transform="translate(235, 70) rotate(15)">
                <ellipse cx="0" cy="0" rx="12" ry="9" fill="#FACC15" stroke="#713F12" strokeWidth="1.5" />
                <path d="M-4,-8 L-4,8 M2,-8 L2,8" stroke="#713F12" strokeWidth="2" />
                <ellipse cx="-4" cy="-10" rx="7" ry="5" fill="#E0F2FE" opacity="0.8" stroke="#0284C7" strokeWidth="1" />
                <ellipse cx="4" cy="-10" rx="7" ry="5" fill="#E0F2FE" opacity="0.8" stroke="#0284C7" strokeWidth="1" />
                <circle cx="7" cy="-2" r="1.5" fill="#000" />
              </g>
            </g>
          )}

          {/* STAGE 15: HOA NỞ KÌ DIỆU - QUẢ NGỌT TRI THỨC (Hào quang, ong bướm & quả ngọt chín mọng) */}
          {stage === 15 && (
            <g>
              {/* Sun rays aura */}
              {!isWilted && (
                <g opacity="0.75">
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => (
                    <line
                      key={idx}
                      x1="150"
                      y1="95"
                      x2={150 + Math.cos((deg * Math.PI) / 180) * 80}
                      y2={95 + Math.sin((deg * Math.PI) / 180) * 80}
                      stroke="#FDE047"
                      strokeWidth="2.5"
                      strokeDasharray="4 4"
                    />
                  ))}
                </g>
              )}

              <path
                d={isWilted ? 'M150,225 Q138,155 120,118' : 'M150,225 Q148,155 150,108'}
                stroke={stemStroke}
                strokeWidth="8.5"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M150,185 Q105,168 94,185 Q112,210 150,185" fill={leafFill} stroke={leafStroke} strokeWidth="2" />
              <path d="M150,175 Q195,158 206,175 Q188,200 150,175" fill={leafFill} stroke={leafStroke} strokeWidth="2" />

              {/* Cluster of 3 Sweet Red Apples/Berries on branch (Quả ngọt tri thức) */}
              <g transform="translate(195, 180)">
                <circle cx="0" cy="0" r="8" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
                <circle cx="10" cy="6" r="7.5" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
                <circle cx="-5" cy="8" r="7" fill="#F87171" stroke="#991B1B" strokeWidth="1.5" />
                <path d="M0,-8 Q3,-14 8,-12" stroke="#15803D" strokeWidth="2" fill="none" />
                <path d="M7,-13 Q12,-16 14,-10 Q8,-11 7,-13" fill="#22C55E" />
              </g>

              {/* Majestic Flower Head */}
              <g transform={isWilted ? 'translate(120, 115) rotate(35)' : 'translate(150, 95)'}>
                {[15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345].map((angle, i) => (
                  <ellipse key={`b-${i}`} cx="0" cy="-40" rx="18" ry="28" fill={isWilted ? '#B45309' : colors.secondary} stroke="#78350F" strokeWidth="1.5" transform={`rotate(${angle})`} />
                ))}
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle, i) => (
                  <ellipse key={`f-${i}`} cx="0" cy="-34" rx="16" ry="25" fill={isWilted ? '#D97706' : colors.primary} stroke={colors.secondary} strokeWidth="2" transform={`rotate(${angle})`} />
                ))}
                <circle cx="0" cy="0" r="25" fill={colors.center} stroke="#451A03" strokeWidth="3" />
                <circle cx="0" cy="0" r="20" fill="#FEF08A" opacity="0.35" />
                <circle cx="-8" cy="-5" r="3.5" fill="#451A03" />
                <circle cx="8" cy="-5" r="3.5" fill="#451A03" />
                <circle cx="-6.5" cy="-6" r="1.2" fill="#FFFFFF" />
                <circle cx="9.5" cy="-6" r="1.2" fill="#FFFFFF" />
                <path d="M-10,6 Q0,18 10,6" stroke="#451A03" strokeWidth="3" strokeLinecap="round" fill="#F43F5E" />
                <circle cx="-15" cy="5" r="4.5" fill="#FB7185" opacity="0.75" />
                <circle cx="15" cy="5" r="4.5" fill="#FB7185" opacity="0.75" />
              </g>

              {/* Butterfly */}
              <g transform="translate(60, 55) rotate(-15)">
                <ellipse cx="-8" cy="-8" rx="10" ry="14" fill="#38BDF8" transform="rotate(-25)" opacity="0.9" />
                <ellipse cx="8" cy="-8" rx="10" ry="14" fill="#38BDF8" transform="rotate(25)" opacity="0.9" />
                <path d="M0,-12 L0,8" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
              </g>
              {/* Cute Bee */}
              <g transform="translate(238, 65) rotate(15)">
                <ellipse cx="0" cy="0" rx="12" ry="9" fill="#FACC15" stroke="#713F12" strokeWidth="1.5" />
                <path d="M-4,-8 L-4,8 M2,-8 L2,8" stroke="#713F12" strokeWidth="2" />
                <ellipse cx="-4" cy="-10" rx="7" ry="5" fill="#E0F2FE" opacity="0.8" stroke="#0284C7" strokeWidth="1" />
                <ellipse cx="4" cy="-10" rx="7" ry="5" fill="#E0F2FE" opacity="0.8" stroke="#0284C7" strokeWidth="1" />
                <circle cx="7" cy="-2" r="1.5" fill="#000" />
              </g>
            </g>
          )}

          {/* ============================================================= */}
          {/* THE FLOWER POT & RICH SOIL BASE                               */}
          {/* ============================================================= */}
          <g>
            {/* Rich Nutrient Soil Rim */}
            <ellipse cx="150" cy="225" rx="68" ry="15" fill="url(#soilGrad)" stroke="#451A03" strokeWidth="2" />

            {/* Clay Pot Trapezoid Body */}
            <polygon
              points="82,225 218,225 198,315 102,315"
              fill="url(#potGrad)"
              stroke="#7C2D12"
              strokeWidth="2.5"
            />

            {/* Upper Pot Rim Collar */}
            <rect
              x="76"
              y="218"
              width="148"
              height="15"
              rx="7"
              fill="#FB923C"
              stroke="#7C2D12"
              strokeWidth="2.5"
            />

            {/* Pot Rim Highlight */}
            <path d="M84,223 L216,223" stroke="#FDBA74" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

            {/* Cute Golden Student Name Plate */}
            <g transform="translate(150, 268)">
              <rect
                x="-52"
                y="-13"
                width="104"
                height="26"
                rx="8"
                fill="#FEF3C7"
                stroke="#B45309"
                strokeWidth="1.5"
              />
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fill="#78350F"
                fontSize="11"
                fontWeight="bold"
                fontFamily="sans-serif"
              >
                {studentName.length > 13 ? studentName.slice(0, 12) + '…' : studentName}
              </text>
              <text
                x="0"
                y="9"
                textAnchor="middle"
                fill="#92400E"
                fontSize="8"
                fontFamily="sans-serif"
              >
                Lớp {className}
              </text>
            </g>

            {/* Cute Pot Plant Face */}
            <circle cx="130" cy="245" r="2.5" fill="#7C2D12" />
            <circle cx="170" cy="245" r="2.5" fill="#7C2D12" />
            {isWilted ? (
              <path d="M145,251 Q150,248 155,251" stroke="#7C2D12" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            ) : (
              <path d="M145,248 Q150,253 155,248" stroke="#7C2D12" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            )}
          </g>
        </svg>

        {/* Interactive Water Button */}
        {interactiveWatering && (
          <button
            onClick={handleWater}
            disabled={isWatering}
            className="mt-3 px-3.5 py-1.5 bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white rounded-full text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 mx-auto cursor-pointer"
            title="Tưới nước chăm sóc chậu hoa"
          >
            <Droplets className="w-3.5 h-3.5 text-sky-200 fill-sky-200" />
            <span>Tưới nước cho hoa</span>
          </button>
        )}
      </div>

      {/* Stage Badge & Academic Milestone Info */}
      <div className="mt-3 space-y-1 max-w-xs">
        <div className="flex items-center justify-center gap-1.5">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${isWilted ? 'text-amber-900 bg-amber-100 border border-amber-300' : stageInfo.badgeColor}`}>
            Giai đoạn {stage}/15 • {stageInfo.title}
          </span>
          {isWilted && (
            <span className="flex items-center gap-0.5 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
              <AlertCircle className="w-3 h-3 text-amber-600" />
              Cần chăm sóc
            </span>
          )}
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed px-2">
          {isWilted ? stageInfo.wiltedDesc : stageInfo.desc}
        </p>

        {/* Progress Bar through 15 Stages */}
        <div className="pt-2">
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold mb-1">
            <span>Tiến độ năm học</span>
            <span>{Math.round((stage / 15) * 100)}% ({stage}/15 giai đoạn)</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <div
              className={`h-full transition-all duration-500 ${
                isWilted
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                  : 'bg-gradient-to-r from-emerald-400 via-teal-400 to-green-500'
              }`}
              style={{ width: `${(stage / 15) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

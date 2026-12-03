import React, { useState } from 'react';
import {
  ShieldCheck,
  Sparkles,
  Sliders,
  Zap,
  MousePointer2,
} from 'lucide-react';
import { motion } from 'motion/react';
import DotGrid from './DotGrid';

interface PresetConfig {
  name: string;
  dotSize: number;
  gap: number;
  baseColor: string;
  activeColor: string;
  proximity: number;
  shockRadius: number;
  shockStrength: number;
  resistance: number;
  returnDuration: number;
  description: string;
}

const PRESETS: PresetConfig[] = [
  {
    name: 'Acid Lime Mesh',
    dotSize: 7,
    gap: 16,
    baseColor: '#1E3A2F',
    activeColor: '#A3E635',
    proximity: 130,
    shockRadius: 280,
    shockStrength: 6,
    resistance: 750,
    returnDuration: 1.5,
    description: 'High-contrast acid lime kinetic perimeter with responsive shockwave dispersal.',
  },
  {
    name: 'Cyan Telemetry',
    dotSize: 8,
    gap: 16,
    baseColor: '#0E3A47',
    activeColor: '#22D3EE',
    proximity: 130,
    shockRadius: 260,
    shockStrength: 5,
    resistance: 750,
    returnDuration: 1.5,
    description: 'Calm cyan telemetry array with balanced inertial spring recovery.',
  },
  {
    name: 'Stealth Perimeter',
    dotSize: 6,
    gap: 20,
    baseColor: '#1E293B',
    activeColor: '#84CC16',
    proximity: 105,
    shockRadius: 210,
    shockStrength: 4,
    resistance: 900,
    returnDuration: 1.2,
    description: 'Low-profile perimeter nodes with heavy inertial dampening resistance.',
  },
];

export const DefenseGridSection: React.FC = () => {
  const [activePresetIndex, setActivePresetIndex] = useState<number>(0);
  const [dotSize, setDotSize] = useState<number>(PRESETS[0].dotSize);
  const [gap, setGap] = useState<number>(PRESETS[0].gap);
  const [baseColor, setBaseColor] = useState<string>(PRESETS[0].baseColor);
  const [activeColor, setActiveColor] = useState<string>(PRESETS[0].activeColor);
  const [proximity, setProximity] = useState<number>(PRESETS[0].proximity);
  const [shockRadius, setShockRadius] = useState<number>(PRESETS[0].shockRadius);
  const [shockStrength, setShockStrength] = useState<number>(PRESETS[0].shockStrength);
  const [resistance, setResistance] = useState<number>(PRESETS[0].resistance);
  const [returnDuration, setReturnDuration] = useState<number>(PRESETS[0].returnDuration);
  const [showControls, setShowControls] = useState<boolean>(false);

  const applyPreset = (index: number) => {
    const p = PRESETS[index];
    setActivePresetIndex(index);
    setDotSize(p.dotSize);
    setGap(p.gap);
    setBaseColor(p.baseColor);
    setActiveColor(p.activeColor);
    setProximity(p.proximity);
    setShockRadius(p.shockRadius);
    setShockStrength(p.shockStrength);
    setResistance(p.resistance);
    setReturnDuration(p.returnDuration);
  };

  return (
    <section id="defense-grid" className="py-20 relative overflow-hidden bg-[#0D1728] border-y border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center text-center mb-10"
        >
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#22D3EE] mb-2">
            Interactive Sandbox
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight mb-3">
            Kinetic <span className="text-[#A3E635]">Defense Matrix</span>
          </h2>
          <p className="text-[#94A3B8] max-w-2xl text-sm sm:text-base leading-relaxed">
            Interactive physics-driven dot matrix canvas. Move your cursor to repel perimeter nodes or click anywhere to trigger a radial shockwave.
          </p>
        </motion.div>

        {/* Interactive Preset Bar & Control Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 bg-[#111F33] p-3 rounded-xl border border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-[#94A3B8] flex items-center gap-1.5 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-[#A3E635]" />
              <span>Presets:</span>
            </span>
            {PRESETS.map((preset, idx) => (
              <button
                key={preset.name}
                onClick={() => applyPreset(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors whitespace-nowrap cursor-pointer ${
                  activePresetIndex === idx
                    ? 'bg-[#A3E635]/15 text-[#A3E635] border border-[#A3E635]/40 font-semibold'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0D1728] border border-transparent'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowControls(!showControls)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              showControls
                ? 'bg-[#A3E635] text-[#080E19] font-semibold'
                : 'bg-[#0D1728] text-[#94A3B8] hover:text-[#F8FAFC] border border-slate-700'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showControls ? 'Hide Tuning' : 'Tune Parameters'}</span>
          </button>
        </div>

        {/* Collapsible Tuning Panel */}
        {showControls && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 p-4 mb-4 bg-[#080E19] border border-slate-800 rounded-xl text-xs font-mono"
          >
            <div>
              <label className="text-[#94A3B8] block mb-1">Dot Size: {dotSize}px</label>
              <input
                type="range"
                min="4"
                max="18"
                value={dotSize}
                onChange={(e) => setDotSize(Number(e.target.value))}
                className="w-full accent-[#A3E635] cursor-pointer"
              />
            </div>

            <div>
              <label className="text-[#94A3B8] block mb-1">Grid Gap: {gap}px</label>
              <input
                type="range"
                min="10"
                max="40"
                value={gap}
                onChange={(e) => setGap(Number(e.target.value))}
                className="w-full accent-[#A3E635] cursor-pointer"
              />
            </div>

            <div>
              <label className="text-[#94A3B8] block mb-1">Proximity: {proximity}px</label>
              <input
                type="range"
                min="60"
                max="240"
                value={proximity}
                onChange={(e) => setProximity(Number(e.target.value))}
                className="w-full accent-[#A3E635] cursor-pointer"
              />
            </div>

            <div>
              <label className="text-[#94A3B8] block mb-1">Shock Radius: {shockRadius}px</label>
              <input
                type="range"
                min="100"
                max="450"
                value={shockRadius}
                onChange={(e) => setShockRadius(Number(e.target.value))}
                className="w-full accent-[#A3E635] cursor-pointer"
              />
            </div>

            <div>
              <label className="text-[#94A3B8] block mb-1">Strength: {shockStrength}</label>
              <input
                type="range"
                min="1"
                max="12"
                value={shockStrength}
                onChange={(e) => setShockStrength(Number(e.target.value))}
                className="w-full accent-[#A3E635] cursor-pointer"
              />
            </div>

            <div>
              <label className="text-[#94A3B8] block mb-1">Resistance: {resistance}</label>
              <input
                type="range"
                min="300"
                max="1500"
                step="50"
                value={resistance}
                onChange={(e) => setResistance(Number(e.target.value))}
                className="w-full accent-[#A3E635] cursor-pointer"
              />
            </div>
          </motion.div>
        )}

        {/* Primary Interactive Stage Container */}
        <div className="relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-[#080E19] shadow-xl group">
          <div className="h-10 px-4 bg-[#111F33]/90 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 text-[#A3E635]">
              <span className="w-2 h-2 rounded-full bg-[#A3E635]" />
              <span className="font-semibold">Defense Grid Canvas</span>
              <span className="text-slate-600 hidden sm:inline">|</span>
              <span className="text-[#94A3B8] hidden sm:inline truncate max-w-md">
                {PRESETS[activePresetIndex].description}
              </span>
            </div>

            <div className="flex items-center gap-3 text-[#94A3B8] text-[11px]">
              <span className="hidden md:flex items-center gap-1 text-[#A3E635]">
                <MousePointer2 className="w-3 h-3" />
                <span>Move to repel</span>
              </span>
              <span className="hidden md:flex items-center gap-1 text-[#22D3EE]">
                <Zap className="w-3 h-3" />
                <span>Click for shockwave</span>
              </span>
            </div>
          </div>

          <div className="w-full h-[380px] sm:h-[440px] relative">
            <DotGrid
              dotSize={dotSize}
              gap={gap}
              baseColor={baseColor}
              activeColor={activeColor}
              proximity={proximity}
              shockRadius={shockRadius}
              shockStrength={shockStrength}
              resistance={resistance}
              returnDuration={returnDuration}
            />

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
              <div className="text-center p-5 rounded-xl bg-[#0D1728]/80 border border-slate-800/80 max-w-xs mx-4 opacity-75 group-hover:opacity-15 transition-opacity duration-300">
                <div className="w-9 h-9 mx-auto rounded-lg bg-[#A3E635]/10 border border-[#A3E635]/30 flex items-center justify-center text-[#A3E635] mb-2">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="text-[#F8FAFC] font-mono font-semibold text-xs tracking-wider uppercase">
                  Interactive Perimeter Grid
                </h3>
                <p className="text-[11px] text-[#94A3B8] mt-1">
                  Hover or click inside the canvas to interact with grid nodes
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

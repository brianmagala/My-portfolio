import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Sliders, 
  RotateCcw, 
  Activity, 
  Radio,
  Zap,
  MousePointer2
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
    name: 'Cyber Defense Matrix',
    dotSize: 8,
    gap: 16,
    baseColor: '#0E3A47',
    activeColor: '#00F0FF',
    proximity: 130,
    shockRadius: 280,
    shockStrength: 6,
    resistance: 750,
    returnDuration: 1.5,
    description: 'High-sensitivity cybernetic defense node array with rapid shockwave dispersal.'
  },
  {
    name: 'React Bits Spec',
    dotSize: 10,
    gap: 15,
    baseColor: '#5227FF',
    activeColor: '#5227FF',
    proximity: 120,
    shockRadius: 250,
    shockStrength: 5,
    resistance: 750,
    returnDuration: 1.5,
    description: 'The signature React Bits royal violet configuration with balanced elastic recovery.'
  },
  {
    name: 'Matrix Infiltration',
    dotSize: 7,
    gap: 14,
    baseColor: '#064E3B',
    activeColor: '#10B981',
    proximity: 140,
    shockRadius: 300,
    shockStrength: 7,
    resistance: 650,
    returnDuration: 1.8,
    description: 'Dense neon green telemetry points with amplified shock impact radius.'
  },
  {
    name: 'Stealth Perimeter',
    dotSize: 6,
    gap: 20,
    baseColor: '#1E293B',
    activeColor: '#38BDF8',
    proximity: 100,
    shockRadius: 200,
    shockStrength: 4,
    resistance: 900,
    returnDuration: 1.2,
    description: 'Low-profile hardened nodes with heavy inertial dampening resistance.'
  }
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
    <section id="defense-grid" className="py-24 relative overflow-hidden bg-[#070B12] border-y border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/50 border border-cyan-500/40 text-xs font-mono text-cyan-400 mb-3 shadow-[0_0_15px_rgba(0,240,255,0.15)]">
            <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
            <span>REACT BITS // INTERACTIVE DEFENSE GRID</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
            Autonomous <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400">DotGrid Defense Matrix</span>
          </h2>
          
          <p className="text-slate-400 max-w-2xl text-sm sm:text-base leading-relaxed">
            Physics-driven kinetic dot canvas with GSAP Inertia. Interactive nodes dynamically react to cursor trajectory velocities, repelling under movement and dispersing outward in shockwaves on click.
          </p>
        </motion.div>

        {/* Interactive Preset Bar & Control Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 bg-slate-900/80 p-3 rounded-xl border border-slate-800 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Presets:</span>
            </span>
            {PRESETS.map((preset, idx) => (
              <button
                key={preset.name}
                onClick={() => applyPreset(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                  activePresetIndex === idx
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-semibold shadow-[0_0_12px_rgba(0,240,255,0.25)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-transparent'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowControls(!showControls)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                showControls
                  ? 'bg-cyan-400 text-slate-950 font-bold'
                  : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{showControls ? 'Hide Parameter Tuning' : 'Tune Parameters'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Tuning Panel */}
        {showControls && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 p-4 mb-4 bg-slate-950/90 border border-cyan-500/30 rounded-xl text-xs font-mono"
          >
            <div>
              <label className="text-slate-400 block mb-1">Dot Size: {dotSize}px</label>
              <input 
                type="range" 
                min="4" 
                max="20" 
                value={dotSize} 
                onChange={(e) => setDotSize(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Grid Gap: {gap}px</label>
              <input 
                type="range" 
                min="10" 
                max="40" 
                value={gap} 
                onChange={(e) => setGap(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Proximity: {proximity}px</label>
              <input 
                type="range" 
                min="60" 
                max="240" 
                value={proximity} 
                onChange={(e) => setProximity(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Shock Radius: {shockRadius}px</label>
              <input 
                type="range" 
                min="100" 
                max="450" 
                value={shockRadius} 
                onChange={(e) => setShockRadius(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Shock Strength: {shockStrength}</label>
              <input 
                type="range" 
                min="1" 
                max="12" 
                value={shockStrength} 
                onChange={(e) => setShockStrength(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Inertia Resistance: {resistance}</label>
              <input 
                type="range" 
                min="300" 
                max="1500" 
                step="50" 
                value={resistance} 
                onChange={(e) => setResistance(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </motion.div>
        )}

        {/* Primary Interactive Stage Container (Matching Usage Example Structure) */}
        <div className="relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-[#0B0F17] shadow-2xl group">
          {/* Top Frame Telemetry Header */}
          <div className="absolute top-0 inset-x-0 h-10 px-4 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between z-20 pointer-events-none text-xs font-mono">
            <div className="flex items-center gap-2 text-cyan-400">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span className="font-semibold tracking-wider">DEFENSE_CANVAS // LIVE MATRIX</span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400 hidden sm:inline">{PRESETS[activePresetIndex].description}</span>
            </div>

            <div className="flex items-center gap-3 text-slate-400 text-[11px]">
              <span className="hidden md:flex items-center gap-1 text-emerald-400">
                <MousePointer2 className="w-3 h-3" />
                <span>Move cursor to repel</span>
              </span>
              <span className="hidden md:flex items-center gap-1 text-cyan-300">
                <Zap className="w-3 h-3" />
                <span>Click to shockwave</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                GSAP Inertia: Active
              </span>
            </div>
          </div>

          {/* Core DotGrid Component Rendered in 600px Height Container */}
          <div style={{ width: '100%', height: '600px', position: 'relative' }}>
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

            {/* Subtle Center Reticle & HUD Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
              <div className="text-center p-6 rounded-2xl bg-slate-950/40 backdrop-blur-[2px] border border-cyan-500/10 max-w-sm mx-4 opacity-70 group-hover:opacity-20 transition-opacity duration-300">
                <div className="w-10 h-10 mx-auto rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-2">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="text-white font-mono font-bold text-sm tracking-wider">
                  KINETIC DEFENSE GRID
                </h4>
                <p className="text-[11px] font-mono text-slate-400 mt-1">
                  Interact with cursor or click anywhere to generate physics shockwaves
                </p>
              </div>
            </div>

            {/* Corner Decorative HUD Brackets */}
            <div className="absolute top-12 left-3 w-4 h-4 border-t-2 border-l-2 border-cyan-500/40 pointer-events-none z-20" />
            <div className="absolute top-12 right-3 w-4 h-4 border-t-2 border-r-2 border-cyan-500/40 pointer-events-none z-20" />
            <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-cyan-500/40 pointer-events-none z-20" />
            <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-cyan-500/40 pointer-events-none z-20" />
          </div>

          {/* Bottom Telemetry Bar */}
          <div className="h-9 px-4 bg-slate-950/90 border-t border-slate-800/80 flex items-center justify-between z-20 text-[11px] font-mono text-slate-400">
            <div className="flex items-center gap-4">
              <span>Nodes: auto-scaled</span>
              <span>Proximity: {proximity}px</span>
              <span className="hidden sm:inline">Shock Radius: {shockRadius}px</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400">GSAP_INERTIA: ONLINE</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

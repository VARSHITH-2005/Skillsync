import React, { useEffect, useState } from 'react';
import { Award, Target, TrendingUp, ShieldCheck } from 'lucide-react';

export default function CompatibilityGauge({ score = 0, targetRole = 'Target Role', isDemoMode = false }) {
  const [displayScore, setDisplayScore] = useState(0);

  // Smooth animation counter
  useEffect(() => {
    let start = 0;
    const duration = 1200; // ms
    const target = Math.min(100, Math.max(0, score));
    const stepTime = 16;
    const steps = duration / stepTime;
    const increment = target / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setDisplayScore(target);
        clearInterval(timer);
      } else {
        setDisplayScore(Math.round(start * 10) / 10);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [score]);

  // Determine status tiers and gradient colors
  const getScoreMeta = (val) => {
    if (val >= 78) {
      return {
        label: 'Strong Match',
        grade: 'Tier A+ Alignment',
        description: 'Excellent semantic overlap with core qualifications and technical stack.',
        strokeColor: '#14b8a6', // brand teal
        gradientId: 'gaugeEmerald',
        textColor: 'text-brand-400',
        badgeBg: 'bg-brand-950/80 text-brand-300 border-brand-700/60',
      };
    } else if (val >= 60) {
      return {
        label: 'Competitive Match',
        grade: 'Tier B Alignment',
        description: 'Strong foundation present with addressable gaps in specialized technologies.',
        strokeColor: '#f59e0b', // amber
        gradientId: 'gaugeAmber',
        textColor: 'text-amber-400',
        badgeBg: 'bg-amber-950/80 text-amber-300 border-amber-700/60',
      };
    } else {
      return {
        label: 'High Upskilling Gap',
        grade: 'Tier C Alignment',
        description: 'Noticeable divergence in core framework and architectural prerequisites.',
        strokeColor: '#f43f5e', // rose
        gradientId: 'gaugeRose',
        textColor: 'text-rose-400',
        badgeBg: 'bg-rose-950/80 text-rose-300 border-rose-700/60',
      };
    }
  };

  const meta = getScoreMeta(displayScore);

  // SVG Geometry
  const radius = 68;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * (displayScore / 100));

  return (
    <div className="glass-panel rounded-2xl p-6 flex flex-col items-center relative overflow-hidden border border-slate-700/60 shadow-xl">
      {/* Background ambient radial glow */}
      <div
        className="absolute w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none -top-10 -right-10"
        style={{ backgroundColor: meta.strokeColor }}
      />

      <div className="w-full flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-brand-400">
            <Target className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
            Role Compatibility
          </span>
        </div>
        <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${meta.badgeBg}`}>
          {meta.label}
        </span>
      </div>

      {/* Circular Animated SVG Gauge */}
      <div className="relative flex items-center justify-center my-2">
        <svg width="180" height="180" className="rotate-[-90deg] transform">
          <defs>
            <linearGradient id="gaugeEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2dd4bf" />
              <stop offset="100%" stopColor="#0d9488" />
            </linearGradient>
            <linearGradient id="gaugeAmber" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="gaugeRose" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
          </defs>

          {/* Background Track Circle */}
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="transparent"
            stroke="#1e293b"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
          />

          {/* Animated Value Circle */}
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="transparent"
            stroke={`url(#${meta.gradientId})`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center Display Value */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className={`text-4xl font-extrabold tracking-tight font-mono ${meta.textColor}`}>
            {displayScore}%
          </span>
          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider mt-0.5">
            Vector Score
          </span>
        </div>
      </div>

      {/* Target Role & Semantic Meta */}
      <div className="mt-3 text-center w-full">
        <h4 className="text-sm font-bold text-slate-100 truncate" title={targetRole}>
          {targetRole}
        </h4>
        <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
          {meta.description}
        </p>
      </div>

      {/* Metric Breakdown Badges */}
      <div className="grid grid-cols-2 gap-2 w-full mt-4 pt-3 border-t border-slate-800/80 text-center">
        <div className="bg-slate-900/50 rounded-lg p-2 border border-slate-800/50">
          <span className="text-[10px] text-slate-400 block uppercase font-medium">NLP Engine</span>
          <span className="text-xs font-semibold text-slate-200 mt-0.5 flex items-center justify-center gap-1">
            <TrendingUp className="w-3 h-3 text-brand-400" />
            {isDemoMode ? 'Heuristic VSM' : 'Gemini Cosine'}
          </span>
        </div>
        <div className="bg-slate-900/50 rounded-lg p-2 border border-slate-800/50">
          <span className="text-[10px] text-slate-400 block uppercase font-medium">Candidate Tier</span>
          <span className="text-xs font-semibold text-slate-200 mt-0.5 flex items-center justify-center gap-1">
            <Award className="w-3 h-3 text-amber-400" />
            {meta.grade}
          </span>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, ChevronDown, ChevronUp, Zap, HelpCircle } from 'lucide-react';

export default function SkillBreakdown({ matchedSkills = [], missingSkills = [] }) {
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'critical', 'high'
  const [expandedIndex, setExpandedIndex] = useState(null);

  const toggleExpand = (idx) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  const filteredMissing = missingSkills.filter((item) => {
    if (activeTab === 'critical') return item.priority?.toLowerCase() === 'critical';
    if (activeTab === 'high') return item.priority?.toLowerCase() === 'high';
    return true;
  });

  const getPriorityStyle = (priority) => {
    const p = (priority || '').toLowerCase();
    if (p === 'critical') {
      return {
        badge: 'bg-rose-950/80 text-rose-300 border-rose-800/80 shadow-rose-950/30',
        dot: 'bg-rose-500',
        text: 'text-rose-400',
      };
    } else if (p === 'high') {
      return {
        badge: 'bg-amber-950/80 text-amber-300 border-amber-800/80 shadow-amber-950/30',
        dot: 'bg-amber-500',
        text: 'text-amber-400',
      };
    } else {
      return {
        badge: 'bg-sky-950/80 text-sky-300 border-sky-800/80 shadow-sky-950/30',
        dot: 'bg-sky-400',
        text: 'text-sky-400',
      };
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-700/60 shadow-xl flex flex-col h-full">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800/80">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">Step 2</span>
            <h3 className="text-base font-bold text-white">Skill Gap Analysis</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Color-coded breakdown comparing resume competencies with job criteria
          </p>
        </div>

        {/* Quick Filter Pill Buttons */}
        <div className="flex items-center space-x-1.5 self-start sm:self-auto bg-slate-900/80 p-1 rounded-xl border border-slate-800/80 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              activeTab === 'all'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Gaps ({missingSkills.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('critical')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              activeTab === 'critical'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-rose-300'
            }`}
          >
            Critical ({missingSkills.filter((m) => m.priority?.toLowerCase() === 'critical').length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 flex-1">
        {/* Left Column: Matched Skills */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <h4 className="text-sm font-bold text-emerald-400">
                Matched Competencies
              </h4>
            </div>
            <span className="text-xs font-mono bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 px-2 py-0.5 rounded-full font-semibold">
              {matchedSkills.length} Verified
            </span>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 flex-1">
            {matchedSkills && matchedSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {matchedSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-950/40 text-emerald-300 border border-emerald-800/50 hover:border-emerald-500/50 hover:bg-emerald-950/70 transition-all shadow-sm"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>{skill}</span>
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-xs text-slate-500">
                No direct keyword matches identified between resume and job description.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Missing Skills */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
              <h4 className="text-sm font-bold text-rose-400">
                Identified Skill Gaps
              </h4>
            </div>
            <span className="text-xs font-mono bg-rose-950/60 text-rose-300 border border-rose-800/60 px-2 py-0.5 rounded-full font-semibold">
              {filteredMissing.length} Actionable
            </span>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-3 flex-1 flex flex-col space-y-2.5 overflow-y-auto max-h-[380px]">
            {filteredMissing && filteredMissing.length > 0 ? (
              filteredMissing.map((item, idx) => {
                const style = getPriorityStyle(item.priority);
                const isExpanded = expandedIndex === idx;

                return (
                  <div
                    key={idx}
                    onClick={() => toggleExpand(idx)}
                    className="bg-slate-900/90 border border-slate-800/90 hover:border-slate-700 rounded-lg p-3 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                        <span className="text-xs font-bold text-slate-200">
                          {item.skill}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border uppercase tracking-wider font-semibold ${style.badge}`}>
                          {item.priority || 'Medium'}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {/* Expandable Actionable Advice */}
                    {isExpanded && (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-800/60 text-[11px] text-slate-300 space-y-1.5 animate-fadeIn">
                        {item.reason && (
                          <p className="leading-relaxed">
                            <strong className="text-slate-400">Impact: </strong>
                            {item.reason}
                          </p>
                        )}
                        {item.recommended_action && (
                          <div className="p-2 bg-slate-850 rounded border border-slate-800 flex items-start space-x-1.5 text-brand-300">
                            <Zap className="w-3.5 h-3.5 text-brand-400 mt-0.5 flex-shrink-0" />
                            <span>{item.recommended_action}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-xs text-slate-500">
                No missing skills found in this view filter.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

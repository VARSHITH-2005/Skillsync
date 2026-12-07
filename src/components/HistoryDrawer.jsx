import React, { useEffect, useState } from 'react';
import {
  X,
  History,
  Trash2,
  ExternalLink,
  RefreshCw,
  Database,
  ArrowRight,
  Calendar,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { getHistory, deleteHistoryItem, getHistoryItem } from '../services/api';

export default function HistoryDrawer({
  isOpen,
  onClose,
  onSelectRecord,
  currentRecordId,
}) {
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getHistory();
      setHistoryList(data.records || []);
    } catch (err) {
      setError(err.message || 'Could not fetch history from Neon PostgreSQL.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchHistory();
    }
  }, [isOpen]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm(`Delete evaluation record #${id}?`)) return;

    setDeletingId(id);
    try {
      await deleteHistoryItem(id);
      setHistoryList((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete record.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSelect = async (id) => {
    try {
      setLoading(true);
      const detail = await getHistoryItem(id);
      onSelectRecord(detail);
      onClose();
    } catch (err) {
      alert(`Could not load record: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-fadeIn">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-out Drawer Panel */}
      <div className="relative w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl h-full flex flex-col z-10">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-brand-950 text-brand-400 border border-brand-800/80">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Evaluation History
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-normal">
                  Neon DB
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Persistent evaluations stored in Neon PostgreSQL
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <button
              type="button"
              onClick={fetchHistory}
              disabled={loading}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Refresh from Neon DB"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-400' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {error && (
            <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-800/60 text-xs text-rose-300">
              {error}
            </div>
          )}

          {loading && historyList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <RefreshCw className="w-8 h-8 animate-spin text-brand-400 mb-3" />
              <p className="text-xs">Querying Neon PostgreSQL records...</p>
            </div>
          ) : historyList.length === 0 ? (
            <div className="text-center py-16 text-slate-400 flex flex-col items-center">
              <History className="w-10 h-10 text-slate-600 mb-3 stroke-[1.5]" />
              <p className="text-sm font-semibold text-slate-300">No Evaluations Yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Upload a resume and click "Run SkillSync Analysis" to store your first cloud record.
              </p>
            </div>
          ) : (
            historyList.map((item) => {
              const isCurrent = currentRecordId === item.id;
              const isDeleting = deletingId === item.id;

              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`group relative p-4 rounded-xl border transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-brand-950/40 border-brand-500/60 shadow-lg shadow-brand-500/5'
                      : 'bg-slate-850/60 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                          #{item.id}
                        </span>
                        <h4 className="text-xs font-bold text-white group-hover:text-brand-300 transition-colors">
                          {item.target_role}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 truncate max-w-[240px]">
                        {item.candidate_name} • {item.file_name}
                      </p>
                    </div>

                    {/* Score Badge */}
                    <div className="text-right">
                      <span
                        className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full border ${
                          item.compatibility_score >= 75
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80'
                            : item.compatibility_score >= 50
                            ? 'bg-amber-950/80 text-amber-300 border-amber-800/80'
                            : 'bg-rose-950/80 text-rose-300 border-rose-800/80'
                        }`}
                      >
                        {item.compatibility_score}%
                      </span>
                    </div>
                  </div>

                  {/* Skills count & Date */}
                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-800/60 text-[11px] text-slate-400">
                    <div className="flex items-center space-x-3">
                      <span className="flex items-center space-x-1 text-emerald-400 font-mono">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{item.matched_skills_count}</span>
                      </span>
                      <span className="flex items-center space-x-1 text-rose-400 font-mono">
                        <AlertTriangle className="w-3 h-3" />
                        <span>{item.missing_skills_count}</span>
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] text-slate-500">{item.created_at}</span>
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, item.id)}
                        disabled={isDeleting}
                        className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-950/50 transition-colors"
                        title="Delete from Neon PostgreSQL"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 text-center text-xs text-slate-500">
          Powered by Neon Serverless PostgreSQL with NullPool
        </div>
      </div>
    </div>
  );
}

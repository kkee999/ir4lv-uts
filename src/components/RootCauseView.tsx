import React from 'react';
import { 
  Sparkles, 
  HelpCircle, 
  BarChart2, 
  Layers, 
  CheckCircle, 
  AlertCircle, 
  ShieldCheck,
  TrendingUp,
  FileText
} from 'lucide-react';
import { SwitchgearState, ShapContribution } from '../types/switchgear';

interface RootCauseViewProps {
  state: SwitchgearState;
  shapContributions: ShapContribution[];
}

export const RootCauseView: React.FC<RootCauseViewProps> = ({
  state,
  shapContributions
}) => {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-950 border border-indigo-700 text-indigo-300 text-xs font-mono font-semibold">
                LAYER 4 DECISION SUPPORT
              </span>
              <span className="text-xs text-slate-400">• Explainable AI (XAI) with SHAP</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Root Cause Diagnostics & SHAP Feature Importance
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
              Decomposing model predictions into tangible physical variables using SHapley Additive exPlanations (SHAP) 
              from a 100-tree Multi-output Random Forest, providing defensible, auditable insights for facility managers.
            </p>
          </div>

          <div className="bg-slate-800/90 border border-slate-700 rounded-xl px-4 py-3 text-right">
            <div className="text-xs text-slate-400">Classified Fault Mode:</div>
            <div className="text-base font-bold font-mono text-amber-300">
              {state.faultMode.replace('_', ' ')}
            </div>
            <div className="text-xs text-emerald-400 font-mono">
              Confidence: {state.faultConfidence}%
            </div>
          </div>
        </div>
      </div>

      {/* SHAP Feature Contribution Waterfall / Bar Ranking */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              SHAP Impact on Switchgear Degradation Score
            </h3>
            <p className="text-xs text-slate-400">
              Contribution percentage of each physical telemetry metric to the anomalous health index
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-3 h-2 rounded bg-rose-500" /> Increases Failure Risk
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-3 h-2 rounded bg-emerald-500" /> Decreases Failure Risk
            </span>
          </div>
        </div>

        {/* Feature Bars */}
        <div className="space-y-4 pt-2">
          {shapContributions.map((shap, index) => {
            const isIncrease = shap.direction === 'increase_risk';
            return (
              <div key={shap.feature} className="space-y-1.5 bg-slate-950/60 p-3 rounded-xl border border-slate-800/60">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center font-mono text-[10px]">
                      {index + 1}
                    </span>
                    <span className="font-semibold text-slate-200">{shap.feature}</span>
                  </div>
                  <span className={`font-mono font-bold text-xs ${isIncrease ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {isIncrease ? '+' : '-'}{shap.contributionPercent}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className={`h-full rounded-full transition-all duration-700 ${
                      isIncrease 
                        ? 'bg-gradient-to-r from-amber-500 to-rose-500' 
                        : 'bg-gradient-to-r from-teal-500 to-emerald-400'
                    }`}
                    style={{ width: `${shap.contributionPercent}%` }}
                  />
                </div>

                <div className="text-[11px] text-slate-400 pl-7">
                  {shap.description}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Probabilistic Multi-Class Fault Diagnosis */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase text-slate-300">1. Loose Bolt Connection</h4>
            <span className="text-xs font-mono font-bold text-amber-300">87.4%</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: '87.4%' }} />
          </div>
          <p className="text-[11px] text-slate-400">
            High localized thermal delta on single phase accompanied by elevated vibration harmonics indicates mechanical clamping loss.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase text-slate-300">2. Contact Tip Arcing & Erosion</h4>
            <span className="text-xs font-mono font-bold text-slate-400">7.9%</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
            <div className="bg-slate-600 h-full rounded-full" style={{ width: '7.9%' }} />
          </div>
          <p className="text-[11px] text-slate-400">
            Normal contact resistance measured across circuit breaker pole contacts; arcing pitting deemed unlikely.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase text-slate-300">3. Continuous Overload</h4>
            <span className="text-xs font-mono font-bold text-slate-400">4.7%</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
            <div className="bg-slate-600 h-full rounded-full" style={{ width: '4.7%' }} />
          </div>
          <p className="text-[11px] text-slate-400">
            Current is 428A on 630A frame (68% capacity). Global overheating ruled out; fault is strictly localized.
          </p>
        </div>
      </div>
    </div>
  );
};

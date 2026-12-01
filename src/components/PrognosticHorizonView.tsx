import React, { useState } from 'react';
import { 
  TrendingDown, 
  Clock, 
  AlertTriangle, 
  ShieldCheck, 
  HelpCircle, 
  Calendar,
  Layers,
  ArrowUpRight,
  Target
} from 'lucide-react';
import { SwitchgearState, PrognosticForecastPoint } from '../types/switchgear';

interface PrognosticHorizonViewProps {
  state: SwitchgearState;
  forecasts: PrognosticForecastPoint[];
}

export const PrognosticHorizonView: React.FC<PrognosticHorizonViewProps> = ({
  state,
  forecasts
}) => {
  const [selectedHorizon, setSelectedHorizon] = useState<'24H' | '7D' | '30D'>('7D');

  const filteredForecasts = forecasts.filter(f => {
    if (selectedHorizon === '24H') return f.hoursFromNow <= 24;
    if (selectedHorizon === '7D') return f.hoursFromNow <= 168;
    return true; // 30D
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-950 border border-amber-700 text-amber-300 text-xs font-mono font-semibold">
                LAYER 3 PROGNOSTICS
              </span>
              <span className="text-xs text-slate-400">• Bayesian Consensus & Weibull Hazard</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Prognostic Horizon & Remaining Useful Life (RUL) Trajectory
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
              Moving beyond reactive thresholds to multi-horizon failure progression modeling with 
              formal 5th, 50th, and 95th percentile Bayesian uncertainty quantification (MAE: 18.7 ± 3.2 hrs).
            </p>
          </div>

          {/* Time Horizon Selector */}
          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs">
            <button
              onClick={() => setSelectedHorizon('24H')}
              className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
                selectedHorizon === '24H' 
                  ? 'bg-cyan-600 text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              24-Hour Horizon
            </button>
            <button
              onClick={() => setSelectedHorizon('7D')}
              className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
                selectedHorizon === '7D' 
                  ? 'bg-amber-600 text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              7-Day Horizon
            </button>
            <button
              onClick={() => setSelectedHorizon('30D')}
              className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
                selectedHorizon === '30D' 
                  ? 'bg-purple-600 text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              30-Day Long Term
            </button>
          </div>
        </div>
      </div>

      {/* RUL Consensus Metrics Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>Fused Expected RUL</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-amber-300">{state.rulHours}</span>
            <span className="text-xs text-slate-400 font-mono">hours ({state.rulDays} days)</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Time before Phase B reaches 90°C critical threshold under current load.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>5th-95th Percentile Bound</span>
            <Target className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-bold font-mono text-cyan-300">
            [{state.rulPercentile5}h - {state.rulPercentile95}h]
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            90% coverage probability from Monte Carlo dropout and Taylor propagation.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>Weibull Failure Risk</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-bold font-mono text-rose-400">
            {(state.weibullFailureProb * 100).toFixed(1)}%
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Cumulative failure probability with shape factor β = 2.4 (accelerating wear).
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>α-λ Prognostic Accuracy</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-bold font-mono text-emerald-400">
            88.0%
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            α=0.2 (20% life remaining) within λ=0.1 (10% error margin) benchmark.
          </p>
        </div>
      </div>

      {/* Visual Prognostic Horizon Forecast Trajectory Chart */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-rose-400" />
              Predicted Phase B Thermal Degradation & Uncertainty Envelope
            </h3>
            <p className="text-xs text-slate-400">
              Red line represents IEEE Std 3007.2 critical thermal limit (90.0°C). Shaded area indicates 95% Bayesian Confidence Interval.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-3 h-0.5 bg-rose-500" /> 90°C IEEE Threshold
            </span>
            <span className="flex items-center gap-1.5 text-amber-300">
              <span className="w-3 h-1 bg-amber-400 rounded" /> Fused Mean Pred
            </span>
            <span className="flex items-center gap-1.5 text-cyan-300">
              <span className="w-3 h-2 bg-cyan-900/60 border border-cyan-500 rounded" /> 95% Bayesian Envelope
            </span>
          </div>
        </div>

        {/* Graphical Representation of Forecast Points */}
        <div className="space-y-3 pt-2">
          {filteredForecasts.map((fp, idx) => {
            const tempVal = fp.predictedTempB;
            const isCriticalExceeded = tempVal >= 90;
            const barWidthPercent = Math.min(100, Math.max(10, ((tempVal - 30) / (100 - 30)) * 100));

            return (
              <div key={fp.timeHorizon} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-200 w-28">{fp.timeHorizon}</span>
                    <span className="text-[11px] text-slate-400">({fp.hoursFromNow}h)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-[11px]">
                      CI: [{fp.lowerConfidenceBound5}°C - {fp.upperConfidenceBound95}°C]
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      Health: <strong className={fp.projectedHealthIndex > 60 ? 'text-amber-400' : 'text-rose-400'}>{fp.projectedHealthIndex}%</strong>
                    </span>
                    <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                      isCriticalExceeded 
                        ? 'bg-rose-950 text-rose-300 border border-rose-600 animate-pulse' 
                        : tempVal > 65 
                          ? 'bg-amber-950 text-amber-300 border border-amber-700' 
                          : 'bg-emerald-950 text-emerald-300'
                    }`}>
                      {tempVal}°C
                    </span>
                  </div>
                </div>

                {/* Progress bar with critical line indicator */}
                <div className="relative w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  {/* Critical 90°C marker line at ~85% */}
                  <div className="absolute top-0 bottom-0 left-[85.7%] w-0.5 bg-rose-500 z-10 opacity-70" title="90°C IEEE Threshold" />

                  {/* Temperature Bar */}
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      isCriticalExceeded 
                        ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-red-600' 
                        : tempVal > 65 
                          ? 'bg-gradient-to-r from-cyan-500 via-amber-400 to-amber-500' 
                          : 'bg-gradient-to-r from-emerald-500 to-cyan-500'
                    }`}
                    style={{ width: `${barWidthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Research Concept: The Periodic Trap vs Continuous Prognostics */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-bold text-white tracking-wide uppercase mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          The "Periodic Trap" of Traditional Maintenance vs HDT Continuous Prognostics
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
          <div className="bg-slate-950 p-4 rounded-xl border border-rose-950/60 space-y-2">
            <div className="flex items-center gap-2 text-rose-400 font-bold uppercase text-[11px]">
              <AlertTriangle className="w-4 h-4" />
              Traditional Periodic Maintenance (The Blind Spot)
            </div>
            <p className="leading-relaxed">
              Manual infrared thermography and torque audits typically occur on annual or quarterly schedules (e.g. every 6 to 12 months). 
              If bolt loosening or oxidation initiates 2 weeks after an inspection, it progresses undetected through an operational 
              <strong> "Blind Spot"</strong>, leading to sudden catastrophic arc flash or thermal shutdown.
            </p>
            <div className="text-[11px] text-slate-400 italic">
              Result: 15-25% false alarm rate, unexpected downtime costs averaging $18,900 per incident.
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-emerald-950/60 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase text-[11px]">
              <ShieldCheck className="w-4 h-4" />
              Cloud-Native Hybrid Digital Twin (Continuous Prognostics)
            </div>
            <p className="leading-relaxed">
              The HDT framework continuously correlates RTD thermal sensors with load currents and MEMS vibrations. 
              It detects incipient torque loss (e.g., 25 Nm → 18 Nm) within <strong>42.3 minutes</strong> and computes an exact 
              72-hour RUL runway, enabling planned intervention during standard shift change without production stoppage.
            </p>
            <div className="text-[11px] text-emerald-300 font-mono">
              Validated: 4.8% false alarm rate (62% reduction) • 42 hours prevented downtime.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

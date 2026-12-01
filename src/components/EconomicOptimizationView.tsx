import React from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  ShieldCheck, 
  Cpu, 
  Sliders, 
  Award, 
  Globe, 
  CheckCircle, 
  Layers,
  ArrowRight
} from 'lucide-react';
import { SwitchgearState } from '../types/switchgear';

interface EconomicOptimizationViewProps {
  state: SwitchgearState;
  onSensorToggle: (mode: 'FULL_ARRAY' | 'MINIMAL_VIABLE') => void;
}

export const EconomicOptimizationView: React.FC<EconomicOptimizationViewProps> = ({
  state,
  onSensorToggle
}) => {
  const isMinimal = state.sensorMode === 'MINIMAL_VIABLE';

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs font-mono font-semibold">
                SME ECONOMIC VIABILITY & SENSITIVITY
              </span>
              <span className="text-xs text-slate-400">• Sarawak PCDS 2030 / UN SDG 9</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              SME Sensor Optimization & Economic ROI Analysis
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
              Demonstrating the commercial feasibility of the Hybrid Digital Twin for Small and Medium Enterprises (SMEs) 
              through minimal viable sensor set trade-off studies and audited 6-month field deployment economics.
            </p>
          </div>

          <div className="bg-slate-800/90 border border-slate-700 rounded-xl px-4 py-3 text-right">
            <div className="text-xs text-slate-400">First-Year ROI Ratio:</div>
            <div className="text-2xl font-bold font-mono text-emerald-400">3.2 : 1</div>
            <div className="text-xs text-slate-300 font-mono">7.3 Months Payback</div>
          </div>
        </div>
      </div>

      {/* Sensor Configuration Sensitivity Analyzer (Section 5.3.1 of paper) */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
              <Sliders className="w-4 h-4 text-purple-400" />
              Sensor Configuration Sensitivity Trade-Off (Section 5.3.1)
            </h3>
            <p className="text-xs text-slate-400">
              Sensitivity analysis revealed that 4 temperature sensors on main busbars capture 92% of maximum fault detection fidelity.
            </p>
          </div>

          {/* Toggle Button */}
          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs">
            <button
              onClick={() => onSensorToggle('FULL_ARRAY')}
              className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
                !isMinimal 
                  ? 'bg-blue-600 text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Full Array (8T + 3V)
            </button>
            <button
              onClick={() => onSensorToggle('MINIMAL_VIABLE')}
              className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
                isMinimal 
                  ? 'bg-purple-600 text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Minimal Viable Set (4T + 2V)
            </button>
          </div>
        </div>

        {/* Side-by-Side Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Full Array Configuration */}
          <div className={`p-5 rounded-2xl border transition-all ${
            !isMinimal 
              ? 'bg-blue-950/20 border-blue-600/80 ring-1 ring-blue-500/20' 
              : 'bg-slate-950/60 border-slate-800 opacity-60'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold font-mono uppercase text-blue-400">
                Full Experimental Array
              </span>
              <span className="text-xs font-bold font-mono text-white">100% Relative Cost</span>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span>Thermal Sensors:</span>
                <span className="font-mono font-bold text-white">8 × PT1000 RTD</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span>Vibration Sensors:</span>
                <span className="font-mono font-bold text-white">3 × MEMS 3-Axis (5 kHz)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span>Hardware & Installation Cost:</span>
                <span className="font-mono font-bold text-slate-200">$13,600 / switchgear</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span>Detection Fidelity (F1-Score):</span>
                <span className="font-mono font-bold text-emerald-400">0.94 (94.0%)</span>
              </div>
              <p className="text-[11px] text-slate-400 pt-2 leading-relaxed">
                Full coverage of all incoming terminals, busbar joints, and outgoing feeder terminations. Optimal for high-criticality assets.
              </p>
            </div>
          </div>

          {/* Minimal Viable Configuration */}
          <div className={`p-5 rounded-2xl border transition-all ${
            isMinimal 
              ? 'bg-purple-950/20 border-purple-600/80 ring-1 ring-purple-500/20' 
              : 'bg-slate-950/60 border-slate-800 opacity-60'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold font-mono uppercase text-purple-400">
                Minimal Viable Sensor Set (SME Optimized)
              </span>
              <span className="text-xs font-bold font-mono text-emerald-400">68% Relative Cost (-32% Saved!)</span>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span>Thermal Sensors:</span>
                <span className="font-mono font-bold text-white">4 × PT1000 RTD (Busbars & Incomer)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span>Vibration Sensors:</span>
                <span className="font-mono font-bold text-white">2 × MEMS (Panel & CB Mech)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span>Hardware & Installation Cost:</span>
                <span className="font-mono font-bold text-emerald-400">$9,250 / switchgear (-32%)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span>Retained Detection Fidelity:</span>
                <span className="font-mono font-bold text-emerald-400">0.91 (90.8% Retained!)</span>
              </div>
              <p className="text-[11px] text-purple-200 pt-2 leading-relaxed">
                Validated in paper: Slashing 4 sensors reduces capital expenditure by 32% while maintaining &gt;90% prognostic accuracy, 
                eliminating the cost barrier for SMEs!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Field Deployment Economic Audits (Section 5.2.3) */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <h3 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-emerald-400" />
          Quantified Economic Benefits (6-Month Industrial Deployment in Sarawak)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400">Prevented Unplanned Downtime:</div>
            <div className="text-2xl font-bold font-mono text-emerald-400">$18,900</div>
            <p className="text-[11px] text-slate-400">
              42 hours of production stoppage avoided at standard manufacturing rate of $450/hour.
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400">Emergency Maintenance Avoidance:</div>
            <div className="text-2xl font-bold font-mono text-emerald-400">$7,500</div>
            <p className="text-[11px] text-slate-400">
              3 high-cost emergency call-outs and weekend premium overtime dispatches eliminated ($2,500 each).
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400">Spare Parts Inventory Optimization:</div>
            <div className="text-2xl font-bold font-mono text-emerald-400">$3,200</div>
            <p className="text-[11px] text-slate-400">
              15% reduction in buffer inventory holding costs through precise remaining useful life forecasting.
            </p>
          </div>
        </div>

        {/* Total Annual Value & ROI Calculation */}
        <div className="bg-gradient-to-r from-emerald-950/40 via-slate-950 to-emerald-950/40 border border-emerald-800/80 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase text-emerald-300 font-bold">
              Audited Annual Financial Return
            </div>
            <div className="text-xl font-bold text-white mt-1">
              $29,600 Total Savings vs $9,250 Minimal Sensor Investment
            </div>
            <div className="text-xs text-slate-300 mt-1">
              Net First-Year Benefit: <strong className="text-emerald-400 font-mono">+$20,350 USD</strong> • False Alarm Reduction: <strong className="text-cyan-300">62%</strong>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-center px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-bold font-mono text-sm shadow-md">
              3.2x ROI
            </div>
            <div className="text-center px-4 py-2 rounded-lg bg-slate-800 text-slate-200 font-bold font-mono text-sm border border-slate-700">
              7.3 Mo Payback
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

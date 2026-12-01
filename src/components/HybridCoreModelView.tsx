import React, { useState } from 'react';
import { 
  GitMerge, 
  Cpu, 
  Binary, 
  Scale, 
  Zap, 
  HelpCircle, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  TrendingUp,
  Sliders,
  ChevronRight
} from 'lucide-react';
import { SwitchgearState } from '../types/switchgear';

interface HybridCoreModelViewProps {
  state: SwitchgearState;
  onSimulateTransient: (isTransient: boolean) => void;
}

export const HybridCoreModelView: React.FC<HybridCoreModelViewProps> = ({
  state,
  onSimulateTransient,
}) => {
  const [showFormulaModal, setShowFormulaModal] = useState(false);

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-700 text-cyan-300 text-xs font-mono font-semibold">
                LAYER 2 & LAYER 3 ENGINE
              </span>
              <span className="text-xs text-slate-400">• The "Law + Data" Convergence</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Hybrid Digital Twin Dual-Core & Bayesian Model Averaging (BMA)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
              Eliminating the "Black Box" opacity of pure ML while overcoming the "White Box" rigidity of pure physics models. 
              Grounded in thermodynamic heat equations and calibrated dynamically via recursive Bayesian fusion.
            </p>
          </div>

          {/* Quick Transient Test Toggle */}
          <div className="flex items-center gap-3 bg-slate-800/90 border border-slate-700/80 rounded-xl p-3">
            <div className="flex flex-col text-right">
              <span className="text-xs font-bold text-white">Dynamic Load Transient:</span>
              <span className="text-[11px] text-slate-400">
                {state.isTransientOperating ? 'Active (>30% Load Delta)' : 'Steady State (<15% Delta)'}
              </span>
            </div>
            <button
              onClick={() => onSimulateTransient(!state.isTransientOperating)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all shadow ${
                state.isTransientOperating
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
              }`}
            >
              {state.isTransientOperating ? 'Transient Triggered' : 'Simulate Surge'}
            </button>
          </div>
        </div>
      </div>

      {/* Layer 2: Side-by-Side Dual-Model Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left: Physics-Based Sub-Model (White Box Grounding) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Physics Sub-Model
                </h3>
                <span className="text-[11px] text-slate-400">
                  15-Node Lumped Parameter Electro-Thermal
                </span>
              </div>
            </div>
            <span className="text-xs px-2 py-0.5 rounded font-mono font-bold bg-blue-950 border border-blue-700 text-blue-300">
              Weight: {(state.bmaWeightPhysics * 100).toFixed(0)}%
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <p className="text-slate-300 leading-relaxed">
              Models heat generation and conduction based on thermal-electrical analogies where electrical resistances and capacitances 
              correspond to their thermal counterparts.
            </p>

            <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 space-y-2 font-mono text-[11px]">
              <div className="text-cyan-400 font-bold uppercase text-[10px]">Lumped Differential Heat Law:</div>
              <div className="bg-slate-900 p-2 rounded text-cyan-200 text-center font-semibold">
                C_i (dT_i / dt) = Σ ((T_j - T_i) / R_ij) + P_loss,i + Q_amb - Q_conv
              </div>
              <div className="text-slate-400 text-[10px] space-y-1 pt-1">
                <div>• P_loss,i = (428A)² × 118.5 μΩ = <strong>{state.powerLossWatts} Watts</strong></div>
                <div>• Dynamic load factor compensation: <strong>Continuous I²R</strong></div>
                <div>• Enclosure airflow coefficient: <strong>0.145 °C/W</strong></div>
                <div>• Aging contact resistance drift: <strong>RLS Calibrated</strong></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Predicted Hotspot T2</div>
                <div className="text-cyan-300 font-bold text-base">{state.physicsPredictedTempB}°C</div>
              </div>
              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Model Residual (Error)</div>
                <div className="text-slate-300 font-bold text-base">{state.physicsResidual}°C</div>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-blue-950/30 border border-blue-900/50 text-[11px] text-blue-200">
              <strong>Core Strength:</strong> High interpretability and physically bound predictions under scarce fault data; prevents impossible temperature extrapolations.
            </div>
          </div>
        </div>

        {/* Right: Data-Driven Sub-Model (Black Box Calibration) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
                <Binary className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Data-Driven Sub-Model
                </h3>
                <span className="text-[11px] text-slate-400">
                  Bi-LSTM Attention & Isolation Forest
                </span>
              </div>
            </div>
            <span className="text-xs px-2 py-0.5 rounded font-mono font-bold bg-teal-950 border border-teal-700 text-teal-300">
              Weight: {(state.bmaWeightML * 100).toFixed(0)}%
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <p className="text-slate-300 leading-relaxed">
              Captures complex nonlinear patterns and noise dynamics using a 2-layer Bidirectional LSTM with Bahdanau attention 
              and unsupervised Isolation Forest for novel anomaly discovery.
            </p>

            <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 space-y-2 font-mono text-[11px]">
              <div className="text-teal-400 font-bold uppercase text-[10px]">Network Configuration:</div>
              <div className="bg-slate-900 p-2 rounded text-teal-200 text-center font-semibold">
                Input (30 timesteps × 17 features) → Bi-LSTM (128 & 64) → Attention → Dense
              </div>
              <div className="text-slate-400 text-[10px] space-y-1 pt-1">
                <div>• Time Window: <strong>60-minute historical sequence</strong></div>
                <div>• Isolation Forest: <strong>100 trees, 0.10 contamination</strong></div>
                <div>• Anomaly Path Score: <strong className="text-amber-400">{state.isolationForestScore}</strong> (&gt;0.6 anomalous)</div>
                <div>• Training Loss: <strong>Huber Loss (δ=1.0) with Adam</strong></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">LSTM Forecast T2</div>
                <div className="text-teal-300 font-bold text-base">{state.lstmPredictedTempB}°C</div>
              </div>
              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Isolation Forest Score</div>
                <div className="text-amber-400 font-bold text-base">{state.isolationForestScore}</div>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-teal-950/30 border border-teal-900/50 text-[11px] text-teal-200">
              <strong>Core Strength:</strong> Rapidly adapts to real-world industrial noise, mechanical vibration harmonics, and subtle multi-sensor cross-couplings.
            </div>
          </div>
        </div>
      </div>

      {/* Layer 3: Bayesian Model Averaging (BMA) Dynamic Fusion Engine */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide uppercase">
                Layer 3: Bayesian Model Averaging (BMA) & Consensus Prognostics
              </h3>
              <p className="text-xs text-slate-400">
                Dynamic weighting based on real-time prediction errors: w_k(t) ∝ exp(-α · RMSE_k(t))
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-mono">
              Fused RUL: <strong className="text-cyan-300 text-sm">{state.rulHours} hrs</strong>
            </span>
          </div>
        </div>

        {/* Dynamic Weight Balance Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-blue-400 font-bold">
              Physics Model Weight: {(state.bmaWeightPhysics * 100).toFixed(1)}%
            </span>
            <span className="text-teal-400 font-bold">
              Data-Driven Model Weight: {(state.bmaWeightML * 100).toFixed(1)}%
            </span>
          </div>

          <div className="w-full h-4 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800 p-0.5">
            <div 
              className="bg-gradient-to-r from-blue-600 to-blue-400 h-full rounded-l-full transition-all duration-700"
              style={{ width: `${state.bmaWeightPhysics * 100}%` }}
            />
            <div 
              className="bg-gradient-to-r from-teal-400 to-teal-600 h-full rounded-r-full transition-all duration-700"
              style={{ width: `${state.bmaWeightML * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
              Dynamic α-sensitivity factor = 0.10
            </span>
            <span className="flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 text-teal-400" />
              Sliding 24-hr evaluation window
            </span>
          </div>
        </div>

        {/* Transient Adaptation Callout (Section 5.1.3 of paper) */}
        <div className={`p-4 rounded-xl border transition-all ${
          state.isTransientOperating
            ? 'bg-amber-950/40 border-amber-600/80 ring-1 ring-amber-500/30'
            : 'bg-slate-950 border-slate-800'
        }`}>
          <div className="flex items-start gap-3">
            <Zap className={`w-5 h-5 flex-shrink-0 mt-0.5 ${state.isTransientOperating ? 'text-amber-400 animate-bounce' : 'text-slate-400'}`} />
            <div className="space-y-1 text-xs">
              <h4 className="font-bold text-slate-200">
                Dynamic Transient Weight Shift (Section 5.1.3):
              </h4>
              <p className="text-slate-300 leading-relaxed">
                When electrical load swings exceed 30% of rated capacity (e.g. large motor startup or factory shift change), 
                pure data-driven models suffer from out-of-distribution hallucinations. The BMA fusion engine automatically increases the 
                <strong> physics model weight from 0.35 to 0.62</strong>, guaranteeing thermodynamic bounds. 
                During steady-state conditions, the ML model takes precedence to capture micro-vibrations and local contact variations.
              </p>
            </div>
          </div>
        </div>

        {/* Fusion Mathematical Equations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 font-mono text-[11px]">
            <div className="text-purple-400 font-bold mb-1">1. Dynamic Weight Equation:</div>
            <div className="text-slate-300 text-center py-1">
              w_k(t) = exp(-α · RMSE_k) / Σ exp(-α · RMSE_j)
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Weights reflect recent validation error, ensuring best model dominates.
            </p>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 font-mono text-[11px]">
            <div className="text-cyan-400 font-bold mb-1">2. Fused Consensus RUL:</div>
            <div className="text-slate-300 text-center py-1">
              RUL̂ = w_phys · RUL_phys + w_ml · RUL_ml
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Linear expectation with formal uncertainty bound propagation.
            </p>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 font-mono text-[11px]">
            <div className="text-amber-400 font-bold mb-1">3. Uncertainty Quantification:</div>
            <div className="text-slate-300 text-center py-1">
              σ²_RUL = Σ w_k² σ_k² + Σ w_k w_j ρ_kj σ_k σ_j
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Accounts for inter-model correlation ρ across operational domains.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

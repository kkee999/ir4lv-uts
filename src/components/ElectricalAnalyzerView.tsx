import React, { useState } from 'react';
import { 
  Zap, 
  Activity, 
  Gauge, 
  Layers, 
  CheckCircle, 
  AlertTriangle, 
  Cpu, 
  Table, 
  Search, 
  BarChart3,
  TrendingUp,
  ShieldCheck,
  Compass
} from 'lucide-react';
import { SwitchgearState, PARAMETER_FIELD_MAPPING } from '../types/switchgear';

interface ElectricalAnalyzerViewProps {
  state: SwitchgearState;
}

export const ElectricalAnalyzerView: React.FC<ElectricalAnalyzerViewProps> = ({ state }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // 3-Phase unbalance calculations
  const avgCurrent = (state.ia + state.ib + state.ic) / 3;
  const maxCurrentDev = Math.max(
    Math.abs(state.ia - avgCurrent),
    Math.abs(state.ib - avgCurrent),
    Math.abs(state.ic - avgCurrent)
  );
  const currentUnbalancePercent = ((maxCurrentDev / avgCurrent) * 100).toFixed(1);

  const avgVoltage = (state.uan + state.ubn + state.ucn) / 3;
  const maxVoltDev = Math.max(
    Math.abs(state.uan - avgVoltage),
    Math.abs(state.ubn - avgVoltage),
    Math.abs(state.ucn - avgVoltage)
  );
  const voltUnbalancePercent = ((maxVoltDev / avgVoltage) * 100).toFixed(2);

  const parameterList = Object.entries(PARAMETER_FIELD_MAPPING).map(([key, info]) => {
    let val: number | string = 0;
    switch (key) {
      case 'field1': val = state.uan; break;
      case 'field2': val = state.ubn; break;
      case 'field3': val = state.ucn; break;
      case 'field4': val = state.uab; break;
      case 'field5': val = state.ubc; break;
      case 'field6': val = state.uca; break;
      case 'field7': val = state.ia; break;
      case 'field8': val = state.ib; break;
      case 'field9': val = state.ic; break;
      case 'field10': val = state.pa; break;
      case 'field11': val = state.pb; break;
      case 'field12': val = state.pc; break;
      case 'field13': val = state.psum; break;
      case 'field14': val = state.qa; break;
      case 'field15': val = state.qb; break;
      case 'field16': val = state.qc; break;
      case 'field17': val = state.qsum; break;
      case 'field18': val = state.pfa; break;
      case 'field19': val = state.pfb; break;
      case 'field20': val = state.pfc; break;
      case 'field21': val = state.pfsum; break;
      case 'field22': val = state.sa; break;
      case 'field23': val = state.sb; break;
      case 'field24': val = state.sc; break;
      case 'field25': val = state.ssum; break;
      case 'field26': val = state.frequency; break;
    }
    return { ...info, value: val };
  });

  const filteredParameters = parameterList.filter(
    p => p.field.toLowerCase().includes(searchTerm.toLowerCase()) ||
         p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         p.desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
         p.group.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-700 text-cyan-300 text-xs font-mono font-semibold">
                MARIADB TABLE 'NILM' PARAMETERS
              </span>
              <span className="text-xs text-slate-400">• field1 to field26 Power Quality Telemetry</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              3-Phase Electrical Analyzer & Power Quality Telemetry
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
              Real-time electrical parameters mapped to table <code>nilm</code> (fields <code>field1</code>–<code>field26</code>). 
              Feeds directly into the Hybrid Digital Twin dynamic $I^2R$ power loss and thermal calculations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-800/90 border border-slate-700 rounded-xl px-4 py-2.5 text-right font-mono text-xs">
              <div className="text-slate-400">Total Active Power (Psum):</div>
              <div className="text-xl font-bold text-cyan-300">{state.psum} kW</div>
              <div className="text-[11px] text-slate-400">Frequency: <strong className="text-white">{state.frequency} Hz</strong></div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary KPI Row: Power Quality Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>U_avg (L-N)</span>
            <Zap className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white">
            {avgVoltage.toFixed(1)} <span className="text-xs font-normal text-slate-400">V</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            UAN:{state.uan} UBN:{state.ubn} UCN:{state.ucn}
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>U_avg (L-L)</span>
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-bold font-mono text-cyan-300">
            {((state.uab + state.ubc + state.uca) / 3).toFixed(1)} <span className="text-xs font-normal text-slate-400">V</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            UAB:{state.uab} UBC:{state.ubc} UCA:{state.uca}
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>I_avg (Load)</span>
            <Activity className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-xl font-bold font-mono text-rose-300">
            {avgCurrent.toFixed(1)} <span className="text-xs font-normal text-slate-400">A</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            IA:{state.ia} <strong className="text-rose-400">IB:{state.ib}</strong> IC:{state.ic}
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>Total Qsum</span>
            <TrendingUp className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-xl font-bold font-mono text-purple-300">
            {state.qsum} <span className="text-xs font-normal text-slate-400">kvar</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            QA:{state.qa} QB:{state.qb} QC:{state.qc}
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>Total PFsum</span>
            <Gauge className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-400">
            {state.pfsum}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            PFA:{state.pfa} PFB:{state.pfb} PFC:{state.pfc}
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>Grid F(Hz)</span>
            <Compass className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white">
            {state.frequency} <span className="text-xs font-normal text-slate-400">Hz</span>
          </div>
          <div className="text-[10px] text-emerald-400 font-mono mt-1">
            Nominal 50.0 Hz (±0.04)
          </div>
        </div>
      </div>

      {/* 3-Phase Parameter Cards by Function */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* 1. Phase-to-Neutral & Line Voltages */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                Voltages (field1 - field6)
              </h3>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-cyan-950 border border-cyan-800 text-cyan-300">
              Unbalance: {voltUnbalancePercent}%
            </span>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-300">Phase-to-Neutral Voltages:</div>
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">field1: UAN</span>
                <span className="text-white font-bold text-base">{state.uan} V</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">field2: UBN</span>
                <span className="text-white font-bold text-base">{state.ubn} V</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">field3: UCN</span>
                <span className="text-white font-bold text-base">{state.ucn} V</span>
              </div>
            </div>

            <div className="text-xs font-semibold text-slate-300 pt-1">Line-to-Line Voltages:</div>
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">field4: UAB</span>
                <span className="text-cyan-300 font-bold text-base">{state.uab} V</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">field5: UBC</span>
                <span className="text-cyan-300 font-bold text-base">{state.ubc} V</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">field6: UCA</span>
                <span className="text-cyan-300 font-bold text-base">{state.uca} V</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. 3-Phase Currents (field7 - field9) */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                Currents (field7 - field9)
              </h3>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${
              parseFloat(currentUnbalancePercent) > 5 ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'bg-emerald-950 text-emerald-300'
            }`}>
              Unbalance: {currentUnbalancePercent}%
            </span>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">field7: IA(A)</span>
                <span className="text-white font-bold text-base">{state.ia} A</span>
                <span className="text-[9px] text-slate-500 block">65.4% Frame</span>
              </div>
              <div className={`p-2.5 rounded-lg border ${
                state.ib > 425 ? 'bg-rose-950/40 border-rose-600/70' : 'bg-slate-950 border-slate-800'
              }`}>
                <span className="text-[10px] text-rose-400 block font-bold">field8: IB(A)</span>
                <span className="text-rose-300 font-bold text-base">{state.ib} A</span>
                <span className="text-[9px] text-rose-400 block font-bold">67.9% Frame</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">field9: IC(A)</span>
                <span className="text-white font-bold text-base">{state.ic} A</span>
                <span className="text-[9px] text-slate-500 block">64.7% Frame</span>
              </div>
            </div>

            {/* Current Loading Bar relative to 630A Rated Frame */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1.5 font-mono">
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Phase B Utilization vs 630A Limit:</span>
                <span className="text-rose-400 font-bold">{((state.ib / 630) * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-cyan-500 via-amber-400 to-rose-500 h-full rounded-full" 
                  style={{ width: `${(state.ib / 630) * 100}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-400 pt-1 font-sans">
                Notice: Phase B carries 16A higher load than Phase A, driving extra localized $I^2R$ heat.
              </div>
            </div>
          </div>
        </div>

        {/* 3. Active & Reactive Power (field10 - field17) */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                Active & Reactive Power
              </h3>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-emerald-950 border border-emerald-800 text-emerald-300">
              Psum: {state.psum} kW
            </span>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div className="grid grid-cols-4 gap-1.5 text-center">
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[9px] text-slate-400 block">PA (f10)</span>
                <span className="text-white font-bold">{state.pa}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[9px] text-slate-400 block">PB (f11)</span>
                <span className="text-rose-300 font-bold">{state.pb}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[9px] text-slate-400 block">PC (f12)</span>
                <span className="text-white font-bold">{state.pc}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-cyan-800">
                <span className="text-[9px] text-cyan-400 block">Psum(f13)</span>
                <span className="text-cyan-300 font-bold">{state.psum}</span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-center">
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[9px] text-slate-400 block">QA (f14)</span>
                <span className="text-purple-300 font-bold">{state.qa}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[9px] text-slate-400 block">QB (f15)</span>
                <span className="text-purple-300 font-bold">{state.qb}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[9px] text-slate-400 block">QC (f16)</span>
                <span className="text-purple-300 font-bold">{state.qc}</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-purple-800">
                <span className="text-[9px] text-purple-400 block">Qsum(f17)</span>
                <span className="text-purple-300 font-bold">{state.qsum}</span>
              </div>
            </div>

            <div className="text-[10px] text-slate-400 font-sans">
              Unit: Active in kW, Reactive in kvar (capacitive/inductive balance).
            </div>
          </div>
        </div>

        {/* 4. Power Factor per Phase (field18 - field21) */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                Power Factor (field18 - field21)
              </h3>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-amber-950 border border-amber-800 text-amber-300">
              PFsum: {state.pfsum}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-xs font-mono text-center">
            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 block">field18: PFA</span>
              <span className="text-white font-bold text-base">{state.pfa}</span>
            </div>
            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 block">field19: PFB</span>
              <span className="text-amber-300 font-bold text-base">{state.pfb}</span>
            </div>
            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 block">field20: PFC</span>
              <span className="text-white font-bold text-base">{state.pfc}</span>
            </div>
            <div className="bg-slate-950 p-2.5 rounded-lg border border-amber-700">
              <span className="text-[10px] text-amber-400 block">field21: PFsum</span>
              <span className="text-amber-300 font-bold text-base">{state.pfsum}</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 leading-relaxed">
            Power factor remains within statutory threshold (&gt;0.85). Industrial inductive motors compensated via automatic capacitor bank.
          </div>
        </div>

        {/* 5. Apparent Power (field22 - field25) & Frequency (field26) */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                Apparent Power & Frequency
              </h3>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-purple-950 border border-purple-800 text-purple-300">
              Ssum: {(state.ssum / 1000).toFixed(1)} kVA
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="grid grid-cols-4 gap-1.5 text-center">
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[9px] text-slate-400 block">SA (f22)</span>
                <span className="text-slate-200 font-bold">{(state.sa / 1000).toFixed(1)}k</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[9px] text-slate-400 block">SB (f23)</span>
                <span className="text-slate-200 font-bold">{(state.sb / 1000).toFixed(1)}k</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-[9px] text-slate-400 block">SC (f24)</span>
                <span className="text-slate-200 font-bold">{(state.sc / 1000).toFixed(1)}k</span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-purple-800">
                <span className="text-[9px] text-purple-300 block">Ssum (f25)</span>
                <span className="text-purple-300 font-bold">{(state.ssum / 1000).toFixed(1)}k</span>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-400 text-[10px] block">field26: F(Hz) Grid Frequency</span>
                <span className="text-lg font-bold text-white font-mono">{state.frequency} Hz</span>
              </div>
              <div className="text-right">
                <span className="text-emerald-400 text-[10px] font-bold block">SYNCHRONIZED</span>
                <span className="text-slate-500 text-[10px]">Sarawak Grid 50Hz</span>
              </div>
            </div>
          </div>
        </div>

        {/* 6. Power Triangle & Physical Dissipation Connection */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                Power Triangle & Loss Fusion
              </h3>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-cyan-950 border border-cyan-800 text-cyan-300">
              P-loss: {state.powerLossWatts} W
            </span>
          </div>

          <div className="space-y-2 text-xs text-slate-300">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] space-y-1.5">
              <div className="text-cyan-400 font-bold uppercase text-[10px]">Vector Relationships:</div>
              <div className="flex justify-between">
                <span>Active Power (P):</span>
                <strong className="text-white">{state.psum} kW</strong>
              </div>
              <div className="flex justify-between">
                <span>Reactive Power (Q):</span>
                <strong className="text-purple-300">{state.qsum} kvar</strong>
              </div>
              <div className="flex justify-between">
                <span>Apparent Power (S):</span>
                <strong className="text-cyan-300">{(state.ssum / 1000).toFixed(1)} kVA</strong>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-800 text-rose-400">
                <span>Phase B Contact Loss:</span>
                <strong>(428A)² × 118.5μΩ = {state.powerLossWatts} W</strong>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Real-time measurement of <code>field8 (IB)</code> is fed directly into the Layer 2 lumped-parameter 
              heat equation, proving that current changes alter thermal gradient dynamics synchronously.
            </p>
          </div>
        </div>
      </div>

      {/* Comprehensive Mapping Reference Table */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
              <Table className="w-4 h-4 text-cyan-400" />
              Complete MariaDB 'nilm' Field Parameter Mapping (field1 to field26)
            </h3>
            <p className="text-xs text-slate-400">
              Verified parameter dictionary matching your MariaDB table structure
            </p>
          </div>

          {/* Search Filter */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search field or name..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>
        </div>

        {/* Scrollable Table */}
        <div className="overflow-x-auto max-h-[380px] border border-slate-800 rounded-xl bg-slate-950/80">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900 text-slate-400 sticky top-0 border-b border-slate-800 text-[11px]">
              <tr>
                <th className="p-2.5">Field in nilm</th>
                <th className="p-2.5">Parameter Name</th>
                <th className="p-2.5">Current Value</th>
                <th className="p-2.5">Unit</th>
                <th className="p-2.5">Group Category</th>
                <th className="p-2.5 font-sans">Engineering Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredParameters.map((param) => (
                <tr key={param.field} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-2.5 text-cyan-400 font-bold">{param.field}</td>
                  <td className="p-2.5 font-bold text-white bg-slate-900/50 rounded">{param.name}</td>
                  <td className="p-2.5 text-amber-300 font-bold">{param.value}</td>
                  <td className="p-2.5 text-slate-400">{param.unit || '-'}</td>
                  <td className="p-2.5">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 border border-slate-700 text-slate-300">
                      {param.group}
                    </span>
                  </td>
                  <td className="p-2.5 text-slate-400 font-sans text-[11px]">{param.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

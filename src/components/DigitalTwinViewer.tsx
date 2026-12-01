import React, { useState } from 'react';
import { 
  Zap, 
  Thermometer, 
  Activity, 
  ShieldAlert, 
  CheckCircle, 
  Gauge, 
  Cpu, 
  TrendingDown, 
  Info, 
  Maximize2,
  AlertTriangle,
  RotateCcw,
  Layers,
  Wrench
} from 'lucide-react';
import { SwitchgearState, HistoricalRecord } from '../types/switchgear';

interface DigitalTwinViewerProps {
  state: SwitchgearState;
  history: HistoricalRecord[];
  onSelectComponent: (componentId: string) => void;
  onRetorque: () => void;
}

export const DigitalTwinViewer: React.FC<DigitalTwinViewerProps> = ({
  state,
  history,
  onSelectComponent,
  onRetorque
}) => {
  const [selectedSensor, setSelectedSensor] = useState<string | null>('T2_BUSBAR_B');
  const [viewMode, setViewMode] = useState<'THERMAL' | 'MECHANICAL' | 'ELECTRICAL'>('THERMAL');

  // Compute thermal color based on temperature
  const getTempColor = (temp: number) => {
    if (temp >= 75) return 'text-rose-400 bg-rose-950/80 border-rose-500 shadow-rose-500/50';
    if (temp >= 62) return 'text-amber-400 bg-amber-950/80 border-amber-500 shadow-amber-500/50';
    return 'text-emerald-400 bg-emerald-950/80 border-emerald-500 shadow-emerald-500/30';
  };

  const getHeatmapGlow = (temp: number) => {
    if (temp >= 75) return 'radial-gradient(circle, rgba(244,63,94,0.4) 0%, rgba(244,63,94,0) 70%)';
    if (temp >= 62) return 'radial-gradient(circle, rgba(245,158,11,0.35) 0%, rgba(245,158,11,0) 70%)';
    return 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, rgba(16,185,129,0) 70%)';
  };

  return (
    <div className="space-y-6">
      {/* KPI Overview Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Health Index */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-medium">Health Index</span>
            <Gauge className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-2xl font-bold font-mono ${
              state.healthIndex >= 85 ? 'text-emerald-400' :
              state.healthIndex >= 60 ? 'text-amber-400' : 'text-rose-400'
            }`}>
              {state.healthIndex}%
            </span>
            <span className="text-[10px] uppercase font-semibold text-slate-400">
              {state.status}
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div 
              className={`h-full transition-all duration-500 ${
                state.healthIndex >= 85 ? 'bg-emerald-500' :
                state.healthIndex >= 60 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${state.healthIndex}%` }}
            />
          </div>
        </div>

        {/* Fused RUL */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-medium">Remaining Life (RUL)</span>
            <TrendingDown className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono text-white">
              {state.rulHours}
            </span>
            <span className="text-xs text-slate-400">hours</span>
            <span className="text-[10px] text-slate-500 font-mono">({state.rulDays}d)</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            95% CI: [{state.rulPercentile5}h - {state.rulPercentile95}h]
          </div>
        </div>

        {/* Hotspot Temp */}
        <div className={`border rounded-xl p-3.5 flex flex-col justify-between shadow-sm ${
          state.tempBusbarB > 65 
            ? 'bg-amber-950/20 border-amber-800/80 ring-1 ring-amber-500/20' 
            : 'bg-slate-900/90 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-medium">Hotspot (Phase B)</span>
            <Thermometer className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono text-rose-300">
              {state.tempBusbarB}°C
            </span>
            <span className="text-[10px] text-amber-400 font-mono">
              ΔT +{(state.tempBusbarB - state.tempBusbarA).toFixed(1)}°C
            </span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            Nominal Phase A: {state.tempBusbarA}°C
          </div>
        </div>

        {/* Phase B Clamping Torque */}
        <div className={`border rounded-xl p-3.5 flex flex-col justify-between shadow-sm ${
          state.phaseBTorqueNm < 22 
            ? 'bg-amber-950/20 border-amber-800/80' 
            : 'bg-slate-900/90 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-medium">Bolt Torque (Phase B)</span>
            <Wrench className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-2xl font-bold font-mono ${state.phaseBTorqueNm < 22 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {state.phaseBTorqueNm}
            </span>
            <span className="text-xs text-slate-400">Nm</span>
            <span className="text-[10px] text-slate-500">(Target 25 Nm)</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            R_contact: {state.contactResistanceMicroOhm} μΩ
          </div>
        </div>

        {/* Active Load & Power */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-medium">Operating Load (Psum)</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono text-cyan-300">
              {state.psum}
            </span>
            <span className="text-xs text-slate-400">kW</span>
            <span className="text-[10px] text-slate-400 font-mono ml-1">({state.frequency}Hz)</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            Current: {state.ib} A • PF: {state.pfsum}
          </div>
        </div>

        {/* Ambient & Environment */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-medium">Compartment Enclosure</span>
            <Activity className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono text-slate-200">
              {state.tempAmbient}°C
            </span>
            <span className="text-xs text-slate-400">/ {state.humidity}% RH</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            Vib RMS: {state.vibCbMechRms} mm/s
          </div>
        </div>
      </div>

      {/* Main Switchgear Digital Twin Graphical Display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Interactive Visual Cabinet Model (8 cols) */}
        <div className="lg:col-span-8 bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden flex flex-col">
          {/* Header Controls for Twin Display */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                <h3 className="text-sm font-bold text-white tracking-wide uppercase">
                  Schneider Electric 400V 630A LV Switchgear
                </h3>
              </div>
              <p className="text-xs text-slate-400">
                Four-layer Digital Twin with 15-node lumped-parameter thermal mapping & multi-sensor overlay
              </p>
            </div>

            {/* View Mode Tabs */}
            <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700 text-xs">
              <button
                onClick={() => setViewMode('THERMAL')}
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  viewMode === 'THERMAL' 
                    ? 'bg-rose-600 text-white shadow' 
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Thermal (8x PT1000)
              </button>
              <button
                onClick={() => setViewMode('MECHANICAL')}
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  viewMode === 'MECHANICAL' 
                    ? 'bg-purple-600 text-white shadow' 
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Vibration (3x MEMS)
              </button>
              <button
                onClick={() => setViewMode('ELECTRICAL')}
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  viewMode === 'ELECTRICAL' 
                    ? 'bg-cyan-600 text-white shadow' 
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Electrical (CTs/VTs)
              </button>
            </div>
          </div>

          {/* Cabinet Structural Blueprint & Sensor Mapping */}
          <div className="relative my-4 w-full h-[460px] bg-slate-950 border-2 border-slate-800 rounded-xl p-4 overflow-hidden flex items-center justify-center select-none">
            
            {/* Background Grid Lines */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-25" />

            {/* Switchgear Cabinet Outline */}
            <div className="relative w-full max-w-[620px] h-[410px] border-2 border-slate-700 rounded-lg bg-slate-900/60 p-3 flex flex-col justify-between shadow-2xl">
              
              {/* Top Compartment: Main Incoming Busbars Phase A, B, C */}
              <div className="relative w-full h-24 border border-slate-700/80 rounded bg-slate-950/70 p-2 flex flex-col justify-between">
                <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Layers className="w-3 h-3 text-cyan-400" />
                    MAIN BUSBAR COMPARTMENT (COPPER 1000A RATING)
                  </span>
                  <span className="text-[10px] text-slate-500">Node N1-N3</span>
                </div>

                {/* Busbar Bars: Phase A, Phase B, Phase C */}
                <div className="grid grid-cols-3 gap-3 h-14 relative items-center">
                  
                  {/* Phase A Busbar */}
                  <div 
                    onClick={() => { setSelectedSensor('T1_BUSBAR_A'); onSelectComponent('T1_BUSBAR_A'); }}
                    className="relative h-11 rounded border border-amber-700/60 bg-gradient-to-r from-amber-700/40 via-amber-600/30 to-amber-700/40 flex items-center justify-between px-2 cursor-pointer hover:border-amber-400 transition-all group"
                  >
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-amber-300">Phase A</span>
                      <span className="text-[9px] text-slate-400 font-mono">
                        {viewMode === 'ELECTRICAL' ? `${state.uan}V • ${state.pa}kW` : `${state.ia} A`}
                      </span>
                    </div>
                    {/* Sensor Badge */}
                    <div className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border shadow-sm ${
                      viewMode === 'ELECTRICAL' ? 'bg-cyan-950/90 text-cyan-300 border-cyan-700' : getTempColor(state.tempBusbarA)
                    }`}>
                      {viewMode === 'ELECTRICAL' ? `IA: ${state.ia}A` : `T1: ${state.tempBusbarA}°C`}
                    </div>
                  </div>

                  {/* Phase B Busbar (HOTSPOT IN MONTH 3 CASE STUDY) */}
                  <div 
                    onClick={() => { setSelectedSensor('T2_BUSBAR_B'); onSelectComponent('T2_BUSBAR_B'); }}
                    className={`relative h-11 rounded border flex items-center justify-between px-2 cursor-pointer transition-all group ${
                      state.tempBusbarB > 62
                        ? 'border-rose-500/80 bg-gradient-to-r from-rose-900/60 via-amber-900/50 to-rose-900/60 shadow-lg shadow-rose-950/80 animate-pulse'
                        : 'border-amber-700/60 bg-gradient-to-r from-amber-700/40 to-amber-600/30'
                    }`}
                  >
                    <div 
                      className="absolute inset-0 pointer-events-none rounded"
                      style={{ background: getHeatmapGlow(state.tempBusbarB) }}
                    />
                    <div className="flex flex-col z-10">
                      <span className="text-[10px] font-bold text-rose-300 flex items-center gap-1">
                        Phase B
                        {state.phaseBTorqueNm < 22 && (
                          <span className="text-[8px] px-1 rounded bg-rose-900/90 text-rose-200">
                            {state.phaseBTorqueNm}Nm!
                          </span>
                        )}
                      </span>
                      <span className="text-[9px] text-slate-300 font-mono">
                        {viewMode === 'ELECTRICAL' ? `${state.ubn}V • ${state.pb}kW` : `${state.ib} A`}
                      </span>
                    </div>
                    <div className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border shadow-md z-10 ${
                      viewMode === 'ELECTRICAL' ? 'bg-rose-950/90 text-rose-300 border-rose-600' : getTempColor(state.tempBusbarB)
                    }`}>
                      {viewMode === 'ELECTRICAL' ? `IB: ${state.ib}A` : `T2: ${state.tempBusbarB}°C`}
                    </div>
                  </div>

                  {/* Phase C Busbar */}
                  <div 
                    onClick={() => { setSelectedSensor('T3_BUSBAR_C'); onSelectComponent('T3_BUSBAR_C'); }}
                    className="relative h-11 rounded border border-amber-700/60 bg-gradient-to-r from-amber-700/40 via-amber-600/30 to-amber-700/40 flex items-center justify-between px-2 cursor-pointer hover:border-amber-400 transition-all group"
                  >
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-amber-300">Phase C</span>
                      <span className="text-[9px] text-slate-400 font-mono">
                        {viewMode === 'ELECTRICAL' ? `${state.ucn}V • ${state.pc}kW` : `${state.ic} A`}
                      </span>
                    </div>
                    <div className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border shadow-sm ${
                      viewMode === 'ELECTRICAL' ? 'bg-cyan-950/90 text-cyan-300 border-cyan-700' : getTempColor(state.tempBusbarC)
                    }`}>
                      {viewMode === 'ELECTRICAL' ? `IC: ${state.ic}A` : `T3: ${state.tempBusbarC}°C`}
                    </div>
                  </div>
                </div>
              </div>

              {/* Middle Compartment: Main Incoming Circuit Breaker (Compact NSX/Masterpact 630A) */}
              <div className="relative w-full h-36 border border-slate-700/80 rounded bg-slate-950/80 p-2.5 flex flex-col justify-between">
                <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1 font-semibold text-slate-300">
                    <Cpu className="w-3.5 h-3.5 text-blue-400" />
                    MAIN INCOMING BREAKER (400V 3P 630A COMPACT)
                  </span>
                  {/* MEMS Vib 2 Marker */}
                  <span 
                    onClick={() => setSelectedSensor('VIB2_CB_MECH')}
                    className="px-2 py-0.5 rounded bg-purple-950 border border-purple-600 text-purple-300 text-[10px] font-mono cursor-pointer hover:bg-purple-900"
                  >
                    V2 (CB Mech): {state.vibCbMechRms} mm/s
                  </span>
                </div>

                {/* Circuit Breaker Incoming Terminals: T4, T5, T6 */}
                <div className="grid grid-cols-3 gap-3 my-1">
                  <button 
                    onClick={() => { setSelectedSensor('T4_TERM_A'); onSelectComponent('T4_TERM_A'); }}
                    className="flex items-center justify-between p-1.5 rounded bg-slate-800/80 border border-slate-700 hover:border-cyan-500 text-left"
                  >
                    <span className="text-[10px] text-slate-300">Term A</span>
                    <span className={`text-[10px] font-mono px-1 rounded ${getTempColor(state.tempTerminalA)}`}>
                      T4: {state.tempTerminalA}°C
                    </span>
                  </button>

                  <button 
                    onClick={() => { setSelectedSensor('T5_TERM_B'); onSelectComponent('T5_TERM_B'); }}
                    className="flex items-center justify-between p-1.5 rounded bg-slate-800/80 border border-slate-700 hover:border-cyan-500 text-left"
                  >
                    <span className="text-[10px] text-slate-300">Term B</span>
                    <span className={`text-[10px] font-mono px-1 rounded ${getTempColor(state.tempTerminalB)}`}>
                      T5: {state.tempTerminalB}°C
                    </span>
                  </button>

                  <button 
                    onClick={() => { setSelectedSensor('T6_TERM_C'); onSelectComponent('T6_TERM_C'); }}
                    className="flex items-center justify-between p-1.5 rounded bg-slate-800/80 border border-slate-700 hover:border-cyan-500 text-left"
                  >
                    <span className="text-[10px] text-slate-300">Term C</span>
                    <span className={`text-[10px] font-mono px-1 rounded ${getTempColor(state.tempTerminalC)}`}>
                      T6: {state.tempTerminalC}°C
                    </span>
                  </button>
                </div>

                {/* Breaker Body Status Indicator */}
                <div className="flex items-center justify-between bg-slate-900 rounded px-2.5 py-1 text-[11px] font-mono text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Breaker Contacts: CLOSED (Energized)
                  </span>
                  <span>400V {state.frequency}Hz • {state.pfsum} PF</span>
                </div>
              </div>

              {/* Bottom Compartment: Outgoing Feeders 1, 2, 3, 4 */}
              <div className="relative w-full h-28 border border-slate-700/80 rounded bg-slate-950/70 p-2 flex flex-col justify-between">
                <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-400" />
                    OUTGOING FEEDERS (CABLE TERMINATIONS)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                      T7: {state.tempFeeder12}°C
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                      T8: {state.tempFeeder34}°C
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 h-14">
                  {[
                    { id: 'F1', name: 'Feeder 1 (Motors)', current: '105 A' },
                    { id: 'F2', name: 'Feeder 2 (Process)', current: '142 A' },
                    { id: 'F3', name: 'Feeder 3 (HVAC)', current: '98 A' },
                    { id: 'F4', name: 'Feeder 4 (Aux)', current: '83 A' },
                  ].map((feeder) => (
                    <div 
                      key={feeder.id}
                      className="border border-slate-800 rounded bg-slate-900/80 p-1.5 flex flex-col justify-between text-left hover:border-slate-600 transition-colors"
                    >
                      <div className="flex items-center justify-between text-[10px] font-semibold text-slate-300">
                        <span>{feeder.id}</span>
                        <span className="text-[9px] text-emerald-400 font-mono">ACTIVE</span>
                      </div>
                      <div className="text-[9px] text-slate-400 truncate">{feeder.name}</div>
                      <div className="text-[9px] font-mono text-cyan-300">{feeder.current}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Environmental Sensor Badge (Enclosure ambient) */}
            <div className="absolute top-2 right-2 bg-slate-900/90 border border-slate-700 rounded-md px-2.5 py-1 text-[10px] font-mono text-slate-300 shadow">
              Enclosure Amb: <strong>{state.tempAmbient}°C</strong> / <strong>{state.humidity}% RH</strong>
            </div>

            {/* Panel Vibration Sensor Badge (Panel RMS) */}
            <div className="absolute bottom-2 left-2 bg-slate-900/90 border border-slate-700 rounded-md px-2.5 py-1 text-[10px] font-mono text-slate-300 shadow flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-purple-400" />
              <span>V1 (Panel RMS): <strong>{state.vibPanelRms} mm/s</strong></span>
            </div>
          </div>

          {/* Interactive Legend & Quick Action */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800 text-xs text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> &lt;62°C Nominal
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> 62-75°C Warning
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" /> &gt;75°C Critical
              </span>
            </div>
            <div className="text-slate-400 italic">
              Tip: Click on Phase B Busbar or any sensor to view governing physics equations.
            </div>
          </div>
        </div>

        {/* Right: Component Inspector & Dynamic Physics Calculation (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Detailed Sensor / Component Dynamic Card */}
          <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-rose-400" />
                <h4 className="text-sm font-bold text-white font-mono">
                  {selectedSensor === 'T2_BUSBAR_B' ? 'Node N2: Phase B Busbar' : 
                   selectedSensor === 'VIB2_CB_MECH' ? 'Node N9: CB Mechanism' : 'Node N1: Phase A Busbar'}
                </h4>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold font-mono ${
                state.tempBusbarB > 65 ? 'bg-amber-950 text-amber-300 border border-amber-700' : 'bg-emerald-950 text-emerald-300'
              }`}>
                {state.tempBusbarB > 65 ? 'THERMAL FAULT' : 'HEALTHY'}
              </span>
            </div>

            {/* Dynamic Physical Properties */}
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Measured Temperature (PT1000):</span>
                <span className="font-mono font-bold text-rose-300 text-sm">{state.tempBusbarB}°C</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Physics Lumped Model (Pred):</span>
                <span className="font-mono text-cyan-300">{state.physicsPredictedTempB}°C (Res: {state.physicsResidual}°C)</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Bi-LSTM 60-min Horizon (Pred):</span>
                <span className="font-mono text-purple-300">{state.lstmPredictedTempB}°C</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Bolt Clamping Torque:</span>
                <span className={`font-mono font-bold ${state.phaseBTorqueNm < 22 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {state.phaseBTorqueNm} Nm <span className="text-slate-500 font-normal">({state.phaseBTorqueNm < 22 ? '-28% loose' : 'nominal'})</span>
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Contact Resistance (R_contact):</span>
                <span className="font-mono text-amber-300">{state.contactResistanceMicroOhm} μΩ (Nominal 35.0 μΩ)</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">I²R Dissipated Power Loss:</span>
                <span className="font-mono text-rose-400 font-bold">{state.powerLossWatts} W</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Isolation Forest Anomaly Score:</span>
                <span className="font-mono text-slate-200">{state.isolationForestScore} (Threshold 0.60)</span>
              </div>
            </div>

            {/* Governing Physics Equation Box */}
            <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 text-[11px] font-mono text-slate-300 space-y-1">
              <div className="text-[10px] text-cyan-400 uppercase font-sans font-semibold">Governing Thermal-Electrical Law:</div>
              <div className="text-cyan-200 bg-slate-900/90 p-1.5 rounded text-center">
                C_i (dT_i / dt) = Σ (T_j - T_i)/R_ij + P_loss,i + Q_amb - Q_conv
              </div>
              <div className="text-[10px] text-slate-400 pt-1">
                Where P_loss = (428A)² × 118.5μΩ = <strong>{state.powerLossWatts} W</strong>.
                Reduced bolt tension causes micro-air gaps, driving resistance and accelerating thermal runaway.
              </div>
            </div>

            {/* Prescriptive Directive & Action Button */}
            {state.phaseBTorqueNm < 22 && (
              <div className="bg-amber-950/40 border border-amber-800/70 rounded-xl p-3 space-y-2.5">
                <div className="flex items-start gap-2 text-xs text-amber-200 font-medium">
                  <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <span>{state.prescriptiveAction}</span>
                </div>
                <button
                  onClick={onRetorque}
                  className="w-full py-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  Perform Re-torque (Simulate Field Action)
                </button>
              </div>
            )}
          </div>

          {/* Quick Stats: Detection Fidelity & Field Deployment */}
          <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-4 text-xs space-y-2">
            <h5 className="font-semibold text-slate-300 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
              HDT Performance Metrics (6-Month Validation)
            </h5>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="bg-slate-950 p-2 rounded border border-slate-800/60">
                <div className="text-slate-400 text-[10px]">F1-Score (Fidelity)</div>
                <div className="text-emerald-400 font-bold text-sm">0.93 ± 0.02</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800/60">
                <div className="text-slate-400 text-[10px]">False Alarm Rate</div>
                <div className="text-cyan-400 font-bold text-sm">4.8% &lt; 5%</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800/60">
                <div className="text-slate-400 text-[10px]">RUL MAE Error</div>
                <div className="text-amber-400 font-bold text-sm">18.7 ± 3.2 hrs</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800/60">
                <div className="text-slate-400 text-[10px]">Detection Latency</div>
                <div className="text-purple-400 font-bold text-sm">42.3 mins</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Historical Trend Charts Row */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              24-Hour Telemetry Progression & Degradation Trajectory
            </h3>
            <p className="text-xs text-slate-400">
              Correlating Phase B thermal rise against Phase A baseline, structural vibration, and Health Index
            </p>
          </div>
          <div className="text-xs font-mono text-slate-400">
            Sampling: Continuous 1Hz RTD / 2kHz MEMS • Synchronized UTC
          </div>
        </div>

        {/* CSS Sparkline Table / Timeline */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                <th className="pb-2">Time (MYT)</th>
                <th className="pb-2">Phase B Hotspot</th>
                <th className="pb-2">Phase A Baseline</th>
                <th className="pb-2">Load Current Ib</th>
                <th className="pb-2">Total Power Psum</th>
                <th className="pb-2">CB Mech Vib</th>
                <th className="pb-2">Phys Wt</th>
                <th className="pb-2">LSTM Wt</th>
                <th className="pb-2 text-right">Health Index</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {history.slice(-8).reverse().map((rec, i) => (
                <tr key={rec.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2 text-slate-400">
                    {new Date(rec.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className={`py-2 font-bold ${rec.tempBusbarB > 62 ? 'text-rose-400' : 'text-slate-200'}`}>
                    {rec.tempBusbarB}°C
                  </td>
                  <td className="py-2 text-slate-300">{rec.tempBusbarA}°C</td>
                  <td className="py-2 text-cyan-300">{rec.currentB} A</td>
                  <td className="py-2 text-amber-300 font-semibold">{rec.psum || 265.9} kW</td>
                  <td className="py-2 text-purple-300">{rec.vibCbMechRms} mm/s</td>
                  <td className="py-2 text-blue-400 font-semibold">{rec.bmaWeightPhysics}</td>
                  <td className="py-2 text-teal-400 font-semibold">{rec.bmaWeightML}</td>
                  <td className="py-2 text-right">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      rec.healthIndex >= 85 ? 'bg-emerald-950 text-emerald-300' :
                      rec.healthIndex >= 60 ? 'bg-amber-950 text-amber-300' : 'bg-rose-950 text-rose-300'
                    }`}>
                      {rec.healthIndex}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

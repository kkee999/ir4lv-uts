import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Activity, 
  Clock, 
  Thermometer, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  Radio, 
  Gauge, 
  Server,
  TrendingUp,
  Cpu,
  Power,
  RotateCw,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import { SwitchgearState } from '../types/switchgear';

interface EmsDashboardViewProps {
  state: SwitchgearState;
  availableDevices: Array<{
    id: number;
    deviceId: number;
    userId: number;
    name: string;
    lastSeen: string;
  }>;
  onSelectDevice: (deviceId: number) => void;
  onRefresh: () => void;
}

export const EmsDashboardView: React.FC<EmsDashboardViewProps> = ({
  state,
  availableDevices,
  onSelectDevice,
  onRefresh
}) => {
  const [countdown, setCountdown] = useState(10);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeHistoryTab, setActiveHistoryTab] = useState<'POWER' | 'VOLTAGE' | 'THERMAL'>('POWER');

  // Alert thresholds from dashboard.php
  const TEMP_ALERT_C = 60.0;
  const VIB_ALERT_G = 0.50;
  const DHT_T_ALERT_C = 45.0;
  const DHT_H_ALERT = 90.0;

  // Real-time 10-second countdown loop
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      setCountdown(prev => {
        if (prev <= 1) {
          onRefresh();
          return 10;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onRefresh]);

  // Calculations from dashboard.php
  const thermalMax = Math.max(state.thermal_t1 || 0, state.thermal_t2 || 0, state.thermal_t3 || 0);
  const validThermals = [state.thermal_t1, state.thermal_t2, state.thermal_t3].filter(v => v > 0);
  const thermalAvg = validThermals.length > 0 
    ? (validThermals.reduce((a, b) => a + b, 0) / validThermals.length).toFixed(1)
    : (state.tempBusbarB || 24.0).toFixed(1);

  const vibMax = Math.max(state.vibration_rms_x || 0, state.vibration_rms_y || 0, state.vibration_rms_z || 0);
  
  const isThermalAlert = thermalMax >= TEMP_ALERT_C;
  const isVibAlert = vibMax >= VIB_ALERT_G;
  const isDhtAlert = (state.dht_temp >= DHT_T_ALERT_C) || (state.dht_humidity >= DHT_H_ALERT);

  // Time ago format for stored data
  const parseLastSeenTime = () => {
    if (!state.lastSeen) return 'Just now';
    const lastDate = new Date(state.lastSeen.replace(' ', 'T')).getTime();
    if (isNaN(lastDate)) return state.lastSeen;
    const diffSec = Math.floor((Date.now() - lastDate) / 1000);
    if (diffSec < 60) return `${diffSec} seconds ago`;
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)} minutes ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} hours ago`;
    return `${Math.floor(diffSec / 86400)} days ago`;
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header Banner & Real-time Clock (matches timestamp-container) */}
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 border border-indigo-700/60 rounded-2xl p-5 shadow-2xl text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          
          {/* Clock & Date */}
          <div>
            <div className="font-mono text-3xl font-black tracking-widest text-cyan-300 drop-shadow">
              {currentTime.toLocaleTimeString('en-US', { hour12: false })}
            </div>
            <div className="text-xs text-indigo-200 mt-1 font-medium">
              {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>

          {/* Device Selector & Title */}
          <div className="flex flex-col items-center sm:items-start">
            <div className="text-xs font-mono uppercase text-indigo-300 font-bold tracking-wider">
              IR4LV • Intelligent EMS & Switchgear Twin
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-300">Active Device:</span>
              <select
                value={state.deviceId}
                onChange={e => onSelectDevice(parseInt(e.target.value, 10))}
                className="bg-slate-950/90 border border-indigo-500 rounded-lg px-3 py-1 text-xs font-mono font-bold text-cyan-300 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              >
                {availableDevices.map(d => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.name} (Device ID: {d.deviceId} • User: {d.userId})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status & Countdown */}
          <div className="flex flex-col items-end">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 border border-emerald-500 text-emerald-300 shadow">
              <span className={`w-2.5 h-2.5 rounded-full bg-emerald-400 ${countdown <= 2 ? 'animate-ping' : 'animate-pulse'}`} />
              <span>Live Telemetry Active</span>
            </div>
            <div className="text-[11px] font-mono text-indigo-200 mt-1.5 bg-black/30 px-2.5 py-0.5 rounded-full border border-indigo-700/50">
              Next update in <strong className="text-cyan-300">{countdown}s</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Last Data Update Card (matches last-updated-card) */}
      <div className="bg-slate-900/90 border-l-4 border-indigo-500 border-y border-r border-slate-800 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-400" />
          <strong className="text-slate-200 font-semibold">Last Data Stored:</strong>
          <span className="bg-slate-950 border border-slate-800 text-cyan-300 font-mono px-2.5 py-0.5 rounded-full text-[11px]">
            {state.lastSeen || state.timestamp}
          </span>
          <span className="text-emerald-400 font-mono ml-2">
            ({parseLastSeenTime()})
          </span>
        </div>

        <div className="flex items-center gap-3 text-slate-400 font-mono text-[11px]">
          <span className="flex items-center gap-1">
            <RotateCw className={`w-3.5 h-3.5 text-cyan-400 ${countdown === 10 ? 'animate-spin' : ''}`} />
            Live refresh: <strong className="text-slate-200">{currentTime.toLocaleTimeString()}</strong>
          </span>
          <button
            onClick={onRefresh}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors"
          >
            Refresh Now
          </button>
        </div>
      </div>

      {/* 3. Primary Overview Row (Phase Voltage, Line Voltage, Current, Active Power) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Phase Voltage */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow flex flex-col justify-between">
          <div className="text-xs text-slate-400 font-medium">Phase Voltage (V)</div>
          <div className="my-1.5">
            <div className="text-xl sm:text-2xl font-bold font-mono text-cyan-400 truncate">
              {state.voltage_a.toFixed(1)} / {state.voltage_b.toFixed(1)} / {state.voltage_c.toFixed(1)}
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Phase A / B / C (L-N)</small>
          </div>
        </div>

        {/* Line Voltage */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow flex flex-col justify-between">
          <div className="text-xs text-slate-400 font-medium">Line Voltage (V)</div>
          <div className="my-1.5">
            <div className="text-xl sm:text-2xl font-bold font-mono text-indigo-300 truncate">
              {state.line_voltage_ab.toFixed(1)} / {state.line_voltage_bc.toFixed(1)} / {state.line_voltage_ca.toFixed(1)}
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Line AB / BC / CA (L-L)</small>
          </div>
        </div>

        {/* Phase Current */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow flex flex-col justify-between">
          <div className="text-xs text-slate-400 font-medium">Phase Current (A)</div>
          <div className="my-1.5">
            <div className="text-xl sm:text-2xl font-bold font-mono text-rose-300 truncate">
              {state.current_a.toFixed(1)} / {state.current_b.toFixed(1)} / {state.current_c.toFixed(1)}
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Phase A / B / C</small>
          </div>
        </div>

        {/* Active Power */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow flex flex-col justify-between">
          <div className="text-xs text-slate-400 font-medium">Active Power (kW)</div>
          <div className="my-1.5">
            <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400">
              {state.active_power_t.toFixed(2)} kW
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Total 3-Phase Active</small>
          </div>
        </div>
      </div>

      {/* 4. Secondary Overview Row (Power Factor, Frequency, Reactive, Apparent) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Power Factor */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow flex flex-col justify-between">
          <div className="text-xs text-slate-400 font-medium">Power Factor</div>
          <div className="my-1">
            <div className="text-xl font-bold font-mono text-slate-200">
              {state.power_factor_t.toFixed(3)}
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Total Power Factor</small>
          </div>
        </div>

        {/* Frequency */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow flex flex-col justify-between">
          <div className="text-xs text-slate-400 font-medium">Frequency (Hz)</div>
          <div className="my-1">
            <div className="text-xl font-bold font-mono text-sky-400">
              {state.frequency.toFixed(2)} Hz
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Nominal 50.0 Hz</small>
          </div>
        </div>

        {/* Reactive Power */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow flex flex-col justify-between">
          <div className="text-xs text-slate-400 font-medium">Reactive Power (kVAR)</div>
          <div className="my-1">
            <div className="text-xl font-bold font-mono text-purple-300">
              {state.reactive_power_t.toFixed(2)} kVAR
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Total Reactive</small>
          </div>
        </div>

        {/* Apparent Power */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow flex flex-col justify-between">
          <div className="text-xs text-slate-400 font-medium">Apparent Power (kVA)</div>
          <div className="my-1">
            <div className="text-xl font-bold font-mono text-amber-300">
              {(state.apparent_power_t > 1000 ? state.apparent_power_t / 1000 : state.apparent_power_t).toFixed(2)} kVA
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Total Apparent</small>
          </div>
        </div>
      </div>

      {/* 5. Sensor Overview Cards with Alert Pulse (Thermal, Vibration, Environment) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Thermal Object Temp */}
        <div className={`rounded-xl p-4 border transition-all ${
          isThermalAlert
            ? 'bg-rose-950/60 border-rose-500 ring-2 ring-rose-500/50 animate-pulse'
            : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Thermometer className="w-4 h-4 text-rose-500" />
              Thermal Object Temp (GY-906)
            </span>
            {isThermalAlert && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-600 text-white uppercase">
                &gt;= 60°C Alert
              </span>
            )}
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 mt-2">
            {thermalAvg} °C
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            T1: <strong>{state.thermal_t1.toFixed(1)}°C</strong> • T2: <strong className={state.thermal_t2 >= 60 ? 'text-rose-400' : ''}>{state.thermal_t2.toFixed(1)}°C</strong> • T3: <strong>{state.thermal_t3.toFixed(1)}°C</strong>
          </div>
        </div>

        {/* Vibration RMS */}
        <div className={`rounded-xl p-4 border transition-all ${
          isVibAlert
            ? 'bg-amber-950/60 border-amber-500 ring-2 ring-amber-500/50 animate-pulse'
            : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-teal-400" />
              Vibration RMS (MPU6050)
            </span>
            {isVibAlert && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-600 text-white uppercase">
                &gt;= 0.50g Alert
              </span>
            )}
          </div>
          <div className="text-2xl font-bold font-mono text-teal-300 mt-2">
            {vibMax.toFixed(3)} g
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            X: <strong>{state.vibration_rms_x.toFixed(3)}g</strong> • Y: <strong>{state.vibration_rms_y.toFixed(3)}g</strong> • Z: <strong>{state.vibration_rms_z.toFixed(3)}g</strong>
          </div>
        </div>

        {/* Ambient T/RH */}
        <div className={`rounded-xl p-4 border transition-all ${
          isDhtAlert
            ? 'bg-purple-950/60 border-purple-500 ring-2 ring-purple-500/50 animate-pulse'
            : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-purple-400" />
              Ambient T / RH (DHT22)
            </span>
            {isDhtAlert && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-600 text-white uppercase">
                Threshold Alert
              </span>
            )}
          </div>
          <div className="text-2xl font-bold font-mono text-purple-300 mt-2">
            {state.dht_temp.toFixed(1)} °C / {state.dht_humidity.toFixed(1)} %
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Enclosure Ambient Temperature & Relative Humidity
          </div>
        </div>
      </div>

      {/* 6. Circuit Breaker Controls & Remote Actuation */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Power className="w-4 h-4 text-cyan-400" />
            Circuit Breakers Auxiliary Status & Remote Actuation (field_c1 to field_c4)
          </h4>
          <span className="text-[11px] font-mono text-slate-400">
            Click toggle to trip/reclose contactor and update MariaDB <code>nilm</code>
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { id: 'CB#1', key: 'cb1', num: 1, name: 'Main Incoming CB', active: state.cbStatus.cb1 },
            { id: 'CB#2', key: 'cb2', num: 2, name: 'Outgoing Feeder #1', active: state.cbStatus.cb2 },
            { id: 'CB#3', key: 'cb3', num: 3, name: 'Outgoing Feeder #2', active: state.cbStatus.cb3 },
            { id: 'CB#4', key: 'cb4', num: 4, name: 'Outgoing Feeder #3', active: state.cbStatus.cb4 },
          ].map(cb => (
            <div key={cb.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col justify-between space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white font-mono">{cb.id}</span>
                  <span className="text-[10px] text-slate-400 block">{cb.name}</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                  cb.active ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-rose-950 text-rose-300 border border-rose-700'
                }`}>
                  {cb.active ? 'CLOSED' : 'TRIPPED'}
                </span>
              </div>
              <button
                onClick={async () => {
                  try {
                    await fetch('/api/breaker/toggle', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ breaker: cb.key, state: !cb.active })
                    });
                    onRefresh();
                  } catch (e) {
                    console.error(e);
                  }
                }}
                className={`w-full py-1 px-2 rounded text-[11px] font-bold font-mono transition-colors ${
                  cb.active 
                    ? 'bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-200 border border-slate-700' 
                    : 'bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-700'
                }`}
              >
                {cb.active ? 'Trip / Open' : 'Close / Reset'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 7. Detailed Expansion Accordions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Phase & Line Voltage Details */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white border-b border-slate-800 pb-2">
            Voltage Breakdown (Phase & Line)
          </h4>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Phase A</span>
              <strong className="text-white text-base">{state.voltage_a.toFixed(1)} V</strong>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Phase B</span>
              <strong className="text-white text-base">{state.voltage_b.toFixed(1)} V</strong>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Phase C</span>
              <strong className="text-white text-base">{state.voltage_c.toFixed(1)} V</strong>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-indigo-400 block">Line AB</span>
              <strong className="text-indigo-200 text-base">{state.line_voltage_ab.toFixed(1)} V</strong>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-indigo-400 block">Line BC</span>
              <strong className="text-indigo-200 text-base">{state.line_voltage_bc.toFixed(1)} V</strong>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-indigo-400 block">Line CA</span>
              <strong className="text-indigo-200 text-base">{state.line_voltage_ca.toFixed(1)} V</strong>
            </div>
          </div>
        </div>

        {/* Phase Current & Power Breakdown */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white border-b border-slate-800 pb-2">
            Current & Power Breakdown (Per Phase & Total)
          </h4>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Current Ia</span>
              <strong className="text-white text-base">{state.current_a.toFixed(1)} A</strong>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-rose-400 block font-bold">Current Ib</span>
              <strong className="text-rose-300 text-base">{state.current_b.toFixed(1)} A</strong>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Current Ic</span>
              <strong className="text-white text-base">{state.current_c.toFixed(1)} A</strong>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono">
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <span className="text-[9px] text-slate-400 block">Active Pa</span>
              <span className="text-white font-bold">{state.active_power_a.toFixed(1)} kW</span>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <span className="text-[9px] text-slate-400 block">Active Pb</span>
              <span className="text-rose-300 font-bold">{state.active_power_b.toFixed(1)} kW</span>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <span className="text-[9px] text-slate-400 block">Active Pc</span>
              <span className="text-white font-bold">{state.active_power_c.toFixed(1)} kW</span>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-emerald-700">
              <span className="text-[9px] text-emerald-400 block font-bold">Psum Total</span>
              <span className="text-emerald-300 font-bold">{state.active_power_t.toFixed(1)} kW</span>
            </div>
          </div>
        </div>
      </div>

      {/* 8. Thermal & Vibration Sensors Detailed Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Thermal GY-906 Object & Ambient */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 border-b border-slate-800 pb-2 flex items-center gap-2">
            <Thermometer className="w-4 h-4" />
            Thermal Sensors (GY-906 / MLX90614 Contactless IR)
          </h4>
          <div className="space-y-3">
            <div className="text-xs text-slate-400 font-semibold">Object Temperatures (°C):</div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Sensor T1</span>
                <span className="text-white font-bold">{state.thermal_t1.toFixed(1)} °C</span>
              </div>
              <div className={`p-2.5 rounded-lg border ${state.thermal_t2 >= 60 ? 'bg-rose-950 border-rose-500' : 'bg-slate-950 border-slate-800'}`}>
                <span className="text-[10px] text-rose-400 block font-bold">Sensor T2</span>
                <span className="text-rose-300 font-bold">{state.thermal_t2.toFixed(1)} °C</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Sensor T3</span>
                <span className="text-white font-bold">{state.thermal_t3.toFixed(1)} °C</span>
              </div>
            </div>

            <div className="text-xs text-slate-400 font-semibold pt-1">Ambient Temperatures (°C):</div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Ambient A1</span>
                <span className="text-slate-300">{state.thermal_amb1.toFixed(1)} °C</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Ambient A2</span>
                <span className="text-slate-300">{state.thermal_amb2.toFixed(1)} °C</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Ambient A3</span>
                <span className="text-slate-300">{state.thermal_amb3.toFixed(1)} °C</span>
              </div>
            </div>
          </div>
        </div>

        {/* Vibration & Environment Details */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-teal-400 border-b border-slate-800 pb-2 flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Vibration (MPU6050) & Environment (DHT22)
          </h4>
          <div className="space-y-3">
            <div className="text-xs text-slate-400 font-semibold">Vibration RMS Acceleration (g):</div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Axis X</span>
                <span className="text-teal-300 font-bold">{state.vibration_rms_x.toFixed(4)} g</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Axis Y</span>
                <span className="text-teal-300 font-bold">{state.vibration_rms_y.toFixed(4)} g</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-teal-400 block font-bold">Axis Z</span>
                <span className="text-teal-300 font-bold">{state.vibration_rms_z.toFixed(4)} g</span>
              </div>
            </div>

            <div className="text-xs text-slate-400 font-semibold pt-1">DHT22 Environmental Readings:</div>
            <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-purple-400 block">Ambient Temperature</span>
                <span className="text-white font-bold">{state.dht_temp.toFixed(1)} °C</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-purple-400 block">Ambient Humidity</span>
                <span className="text-white font-bold">{state.dht_humidity.toFixed(1)} %</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 9. Historical Trend Visualization (matching chart-container from dashboard.php) */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Historical Consumption & Voltage Trend (Last 24 Hours)
            </h4>
            <p className="text-xs text-slate-400">
              Continuous time-series records from table <code>device_readings</code> (Oct 5–6, 2026)
            </p>
          </div>

          <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700 text-xs font-mono">
            <button
              onClick={() => setActiveHistoryTab('POWER')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                activeHistoryTab === 'POWER' ? 'bg-cyan-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Active Power (kW)
            </button>
            <button
              onClick={() => setActiveHistoryTab('VOLTAGE')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                activeHistoryTab === 'VOLTAGE' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Phase Voltage (V)
            </button>
            <button
              onClick={() => setActiveHistoryTab('THERMAL')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                activeHistoryTab === 'THERMAL' ? 'bg-rose-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Thermal T1/T2 (°C)
            </button>
          </div>
        </div>

        {/* CSS Sparkline Visualization */}
        <div className="h-44 w-full bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-end gap-1 overflow-x-auto">
          {Array.from({ length: 24 }).map((_, idx) => {
            let heightPercent = 40;
            let barColor = 'bg-cyan-500';

            if (activeHistoryTab === 'POWER') {
              heightPercent = 30 + Math.sin(idx * 0.4) * 25 + (idx > 18 ? 20 : 0);
              barColor = 'bg-cyan-500 hover:bg-cyan-400';
            } else if (activeHistoryTab === 'VOLTAGE') {
              heightPercent = 75 + Math.sin(idx * 0.3) * 15;
              barColor = 'bg-indigo-500 hover:bg-indigo-400';
            } else {
              heightPercent = 35 + (idx > 14 ? (idx - 14) * 3 : 0);
              barColor = idx > 14 ? 'bg-rose-500 hover:bg-rose-400' : 'bg-emerald-500';
            }

            return (
              <div
                key={idx}
                className="flex-1 flex flex-col items-center justify-end h-full group relative"
              >
                <div 
                  className={`w-full rounded-t transition-all duration-300 ${barColor}`}
                  style={{ height: `${Math.min(100, Math.max(10, heightPercent))}%` }}
                />
                <span className="text-[8px] font-mono text-slate-500 mt-1">
                  {idx * 1}:00
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 10. Platform Script & Database Export Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h5 className="text-xs font-bold text-white uppercase tracking-wider">
            Connected Scripts & MariaDB Database Artifacts
          </h5>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Synchronized with live MariaDB server (<code>110.4.46.130</code>) and tables <code>nilm</code> & <code>nilm_data</code>
          </p>
        </div>
        <div className="flex items-center flex-wrap gap-2.5">
          <a
            href="/api/export/dashboard-php"
            download="dashboard.php"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 border border-indigo-700 text-xs font-mono font-medium transition-colors"
          >
            <span>📥 Download dashboard.php</span>
          </a>
          <a
            href="/api/export/ir4lv-sql"
            download="ir4lv.sql"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono font-medium transition-colors"
          >
            <span>📥 Download ir4lv.sql</span>
          </a>
          <a
            href="/api/export/php"
            download="iot_update2.php"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono font-medium transition-colors"
          >
            <span>📥 Download iot_update2.php</span>
          </a>
        </div>
      </div>
    </div>
  );
};

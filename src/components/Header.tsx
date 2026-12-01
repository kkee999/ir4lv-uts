import React from 'react';
import { 
  Database, 
  Activity, 
  Clock, 
  Flame, 
  CheckCircle2, 
  AlertTriangle, 
  Wrench, 
  Cpu,
  RefreshCw,
  Sliders,
  Server
} from 'lucide-react';
import { SwitchgearState, PlatformStatus } from '../types/switchgear';

interface HeaderProps {
  status: PlatformStatus | null;
  state: SwitchgearState | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onFaultInject: (scenario: string) => void;
  onSensorToggle: (mode: 'FULL_ARRAY' | 'MINIMAL_VIABLE') => void;
  onRetorque: () => void;
  onRefreshDb: () => void;
  isDbLoading: boolean;
  onSelectDevice?: (deviceId: number) => void;
}

export const Header: React.FC<HeaderProps> = ({
  status,
  state,
  activeTab,
  setActiveTab,
  onFaultInject,
  onSensorToggle,
  onRetorque,
  onRefreshDb,
  isDbLoading,
  onSelectDevice
}) => {
  const db = status?.database;
  const isHealthy = state?.status === 'NORMAL';
  const isWarning = state?.status === 'WARNING';
  const isCritical = state?.status === 'CRITICAL';
  const devices = status?.availableDevices || [];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      {/* Top Bar: Platform Identity & System Status */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        
        {/* Title & Research Branding */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/30">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                IR4LV Cloud Platform
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800 font-mono font-medium">
                  HDT & EMS
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400">
              Low-Voltage Switchgear EMS • Dev by <span className="text-cyan-300 font-medium">Kee K.K. / Owen Kee</span> • <span className="text-slate-300">University of Technology Sarawak (C) 2026</span>
            </p>
          </div>
        </div>

        {/* Center / Right: Live Device Switcher, MariaDB Indicator & Controls */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Device Switcher Dropdown */}
          {devices.length > 0 && onSelectDevice && (
            <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-xs">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <select
                value={state?.deviceId || 1111}
                onChange={e => onSelectDevice(parseInt(e.target.value, 10))}
                className="bg-transparent text-slate-200 font-mono font-bold focus:outline-none cursor-pointer"
              >
                {devices.map(d => (
                  <option key={d.deviceId} value={d.deviceId} className="bg-slate-900 text-white">
                    {d.name} ({d.deviceId})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* MariaDB Live Status Pill */}
          <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 rounded-lg px-3 py-1.5 text-xs shadow-inner">
            <Database className="w-3.5 h-3.5 text-sky-400" />
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 font-mono">
                <span className={`w-2 h-2 rounded-full ${db?.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                <span className="text-slate-200 font-semibold">{db?.connected ? 'MariaDB Live' : 'Local Sync'}</span>
                <span className="text-slate-400">({db?.host || '110.4.46.130'})</span>
              </div>
              <div className="text-[10px] text-slate-400">
                {db?.connected ? `${db.latencyMs}ms latency • ir4lv db` : 'Sync cache active'}
              </div>
            </div>
            <button 
              onClick={onRefreshDb}
              disabled={isDbLoading}
              title="Ping & Test MariaDB connection"
              className="ml-1 p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-cyan-300 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isDbLoading ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          </div>

          {/* Timezone Badge */}
          <div className="hidden lg:flex items-center gap-1.5 bg-slate-800/60 border border-slate-700/60 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>MYT (UTC+8)</span>
          </div>

          {/* Quick Simulation Fault Presets */}
          <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg p-0.5 text-xs">
            <span className="px-2 text-[11px] text-slate-400 font-medium hidden sm:inline">Scenario:</span>
            <button
              onClick={() => onFaultInject('NORMAL')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                isHealthy 
                  ? 'bg-emerald-600 text-white shadow-sm' 
                  : 'text-slate-300 hover:bg-slate-700'
              }`}
            >
              Normal
            </button>
            <button
              onClick={() => onFaultInject('LOOSE_CONNECTION')}
              title="Month 3 Case Study: Phase B bolt loosened from 25 to 18 Nm"
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                state?.faultMode === 'LOOSE_CONNECTION' && isWarning
                  ? 'bg-amber-600 text-white shadow-sm' 
                  : 'text-slate-300 hover:bg-slate-700'
              }`}
            >
              Loose Bolt (18Nm)
            </button>
            <button
              onClick={() => onFaultInject('SEVERE_THERMAL_RUNAWAY')}
              title="Incipient critical failure: torque dropped to 14 Nm, 84.5°C"
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                isCritical 
                  ? 'bg-rose-600 text-white shadow-sm animate-pulse' 
                  : 'text-slate-300 hover:bg-slate-700'
              }`}
            >
              Critical Runaway
            </button>
          </div>

          {/* Sensor Config Optimizer Toggle */}
          <button
            onClick={() => onSensorToggle(state?.sensorMode === 'FULL_ARRAY' ? 'MINIMAL_VIABLE' : 'FULL_ARRAY')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              state?.sensorMode === 'MINIMAL_VIABLE'
                ? 'bg-purple-950/70 border-purple-600 text-purple-200'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
            title="Toggle between Full Array (8T+3V) and Minimal Viable Sensor Set (4T+2V)"
          >
            <Sliders className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden md:inline">
              {state?.sensorMode === 'MINIMAL_VIABLE' ? 'Minimal Set (4T+2V)' : 'Full Set (8T+3V)'}
            </span>
          </button>
        </div>
      </div>

      {/* Alert / Warning Banner if Anomaly Detected */}
      {!isHealthy && state && (
        <div className={`px-4 sm:px-6 lg:px-8 py-2 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${
          isCritical 
            ? 'bg-rose-950/80 border-rose-800/80 text-rose-200' 
            : 'bg-amber-950/70 border-amber-800/80 text-amber-200'
        }`}>
          <div className="flex items-center gap-2">
            <AlertTriangle className={`w-4 h-4 flex-shrink-0 ${isCritical ? 'text-rose-400 animate-bounce' : 'text-amber-400'}`} />
            <span className="font-semibold uppercase tracking-wider">
              {isCritical ? 'CRITICAL ALERT' : 'PROGNOSTIC WARNING'}:
            </span>
            <span>{state.prescriptiveAction}</span>
            <span className="hidden sm:inline font-mono text-slate-300 ml-2">
              (RUL: <strong>{state.rulHours} hrs</strong> • Confidence: <strong>{state.faultConfidence}%</strong>)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onRetorque}
              className="flex items-center gap-1.5 px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all shadow hover:shadow-amber-500/20 active:scale-95"
            >
              <Wrench className="w-3.5 h-3.5" />
              Apply Maintenance: Re-torque to 25 Nm
            </button>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-1 sm:space-x-3 overflow-x-auto py-2 no-scrollbar">
          {[
            { id: 'ems-dashboard', label: '1. EMS Dashboard (dashboard.php)' },
            { id: 'digital-twin', label: '2. Digital Twin & Visual Model' },
            { id: 'electrical-analyzer', label: '3. 3-Phase Power Quality' },
            { id: 'hybrid-core', label: '4. Hybrid Core & BMA Fusion' },
            { id: 'prognostics', label: '5. Prognostics & RUL Horizon' },
            { id: 'root-cause', label: '6. Root Cause & SHAP XAI' },
            { id: 'prescriptive', label: '7. Prescriptive Work Orders' },
            { id: 'economic', label: '8. SME Sensor & ROI Analysis' },
            { id: 'mariadb-iot', label: '9. MariaDB & IoT Ingestion' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

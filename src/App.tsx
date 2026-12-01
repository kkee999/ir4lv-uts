import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { EmsDashboardView } from './components/EmsDashboardView';
import { DigitalTwinViewer } from './components/DigitalTwinViewer';
import { ElectricalAnalyzerView } from './components/ElectricalAnalyzerView';
import { HybridCoreModelView } from './components/HybridCoreModelView';
import { PrognosticHorizonView } from './components/PrognosticHorizonView';
import { RootCauseView } from './components/RootCauseView';
import { PrescriptiveWorkOrders } from './components/PrescriptiveWorkOrders';
import { EconomicOptimizationView } from './components/EconomicOptimizationView';
import { MariaDbIoTHub } from './components/MariaDbIoTHub';
import { 
  SwitchgearState, 
  HistoricalRecord, 
  PrognosticForecastPoint, 
  ShapContribution, 
  PlatformStatus 
} from './types/switchgear';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('ems-dashboard');
  const [status, setStatus] = useState<PlatformStatus | null>(null);
  const [state, setState] = useState<SwitchgearState | null>(null);
  const [history, setHistory] = useState<HistoricalRecord[]>([]);
  const [forecasts, setForecasts] = useState<PrognosticForecastPoint[]>([]);
  const [shapContributions, setShapContributions] = useState<ShapContribution[]>([]);
  const [isDbLoading, setIsDbLoading] = useState(false);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);

  // Fetch full data
  const fetchData = useCallback(async () => {
    try {
      const [resStatus, resLive, resHist, resProg, resShap] = await Promise.all([
        fetch('/api/status'),
        fetch('/api/switchgear/101/live'),
        fetch('/api/switchgear/101/history'),
        fetch('/api/switchgear/101/prognostics'),
        fetch('/api/switchgear/101/root-cause'),
      ]);

      if (resStatus.ok) setStatus(await resStatus.json());
      if (resLive.ok) setState(await resLive.json());
      if (resHist.ok) setHistory(await resHist.json());
      if (resProg.ok) setForecasts(await resProg.json());
      if (resShap.ok) setShapContributions(await resShap.json());
    } catch (err) {
      console.error('Fetch error:', err);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // Poll every 3 seconds for continuous digital twin dynamics
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleSelectDevice = async (deviceId: number) => {
    try {
      const res = await fetch('/api/devices/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId }),
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error('Select device error:', err);
    }
  };

  // Handlers
  const handleFaultInject = async (scenario: string) => {
    try {
      const res = await fetch('/api/simulate/fault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario }),
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSensorToggle = async (mode: 'FULL_ARRAY' | 'MINIMAL_VIABLE') => {
    try {
      const res = await fetch('/api/simulate/sensor-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRetorque = async () => {
    try {
      const res = await fetch('/api/switchgear/101/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actionType: 'RETORQUE_PHASE_B' }),
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRefreshDb = async () => {
    setIsDbLoading(true);
    try {
      const res = await fetch('/api/db/test', { method: 'POST' });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDbLoading(false);
    }
  };

  const handleSimulateTransient = async (isTransient: boolean) => {
    try {
      await fetch('/api/simulate/fault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario: isTransient ? 'OVERLOAD' : 'NORMAL'
        }),
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      {/* Top Navigation & Status Bar */}
      <Header
        status={status}
        state={state}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onFaultInject={handleFaultInject}
        onSensorToggle={handleSensorToggle}
        onRetorque={handleRetorque}
        onRefreshDb={handleRefreshDb}
        isDbLoading={isDbLoading}
        onSelectDevice={handleSelectDevice}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {state ? (
          <>
            {activeTab === 'ems-dashboard' && (
              <EmsDashboardView
                state={state}
                availableDevices={status?.availableDevices || []}
                onSelectDevice={handleSelectDevice}
                onRefresh={fetchData}
              />
            )}

            {activeTab === 'digital-twin' && (
              <DigitalTwinViewer
                state={state}
                history={history}
                onSelectComponent={(id) => setSelectedComponentId(id)}
                onRetorque={handleRetorque}
              />
            )}

            {activeTab === 'electrical-analyzer' && (
              <ElectricalAnalyzerView
                state={state}
              />
            )}

            {activeTab === 'hybrid-core' && (
              <HybridCoreModelView
                state={state}
                onSimulateTransient={handleSimulateTransient}
              />
            )}

            {activeTab === 'prognostics' && (
              <PrognosticHorizonView
                state={state}
                forecasts={forecasts}
              />
            )}

            {activeTab === 'root-cause' && (
              <RootCauseView
                state={state}
                shapContributions={shapContributions}
              />
            )}

            {activeTab === 'prescriptive' && (
              <PrescriptiveWorkOrders
                state={state}
                onRetorque={handleRetorque}
              />
            )}

            {activeTab === 'economic' && (
              <EconomicOptimizationView
                state={state}
                onSensorToggle={handleSensorToggle}
              />
            )}

            {activeTab === 'mariadb-iot' && (
              <MariaDbIoTHub
                dbStatus={status?.database}
                onRefreshDb={handleRefreshDb}
                isLoading={isDbLoading}
              />
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-96 space-y-4">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            <div className="text-sm font-mono text-slate-400">
              Initializing Hybrid Digital Twin Engine & Connecting to MariaDB (110.4.46.130)...
            </div>
          </div>
        )}
      </main>

      {/* Industrial Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-xs text-slate-400 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-bold text-slate-200">IR4LV Cloud Platform</span> — A Cloud-Based Hybrid Digital Twin Framework for Predictive Maintenance of Low-Voltage Switchgears.
            <div className="text-[11px] text-slate-500 mt-0.5">
              Power System Laboratory, University of Technology Sarawak (UTS) • Advisor: Dr. Yong Ching Yee • UN SDG 9 / PCDS 2030
            </div>
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <span>DB: <strong>110.4.46.130:3306</strong> (ir4lv)</span>
            <span>•</span>
            <span>Ingestion: <strong>/iot_update2.php</strong></span>
            <span>•</span>
            <span className="text-emerald-400 font-bold">F1: 0.94 • MAE: 18.7h</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

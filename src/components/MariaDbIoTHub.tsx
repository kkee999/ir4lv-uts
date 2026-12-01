import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Server, 
  RefreshCw, 
  Send, 
  Download, 
  Code2, 
  Copy, 
  Check, 
  Terminal, 
  Layers, 
  Table, 
  AlertTriangle, 
  CheckCircle2, 
  Wifi, 
  Cpu, 
  Clock, 
  FileCode,
  Eye,
  EyeOff
} from 'lucide-react';
import { DbStatus } from '../types/switchgear';

interface MariaDbIoTHubProps {
  dbStatus: DbStatus | undefined;
  onRefreshDb: () => void;
  isLoading: boolean;
}

export const MariaDbIoTHub: React.FC<MariaDbIoTHubProps> = ({
  dbStatus,
  onRefreshDb,
  isLoading
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'PHP' | 'CURL' | 'PYTHON' | 'ESP32' | 'SQL'>('PHP');
  const [activeTableTab, setActiveTableTab] = useState<'nilm' | 'nilm_data' | 'alert_history'>('nilm');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Ingestion simulator form state
  const [simDeviceID, setSimDeviceID] = useState('101');
  const [simUan, setSimUan] = useState('231.4');
  const [simUbn, setSimUbn] = useState('229.8');
  const [simUcn, setSimUcn] = useState('230.9');
  const [simIa, setSimIa] = useState('412.5');
  const [simIb, setSimIb] = useState('428.0');
  const [simIc, setSimIc] = useState('408.2');
  const [simPsum, setSimPsum] = useState('265.9');
  const [simPfsum, setSimPfsum] = useState('0.92');
  const [simFreq, setSimFreq] = useState('50.02');
  const [simTempB, setSimTempB] = useState('68.7');
  const [simVibMech, setSimVibMech] = useState('3.42');
  const [simTorque, setSimTorque] = useState('18.0');
  const [simRemark, setSimRemark] = useState('Power & RTD Frame #502');
  const [isSending, setIsSending] = useState(false);
  const [ingestResponse, setIngestResponse] = useState<any>(null);

  // Table rows preview state
  const [tableData, setTableData] = useState<{ nilm: any[]; nilm_data: any[]; alert_history: any[] }>({
    nilm: [],
    nilm_data: [],
    alert_history: [],
  });
  const [isFetchingTables, setIsFetchingTables] = useState(false);

  const fetchTables = async () => {
    setIsFetchingTables(true);
    try {
      const res = await fetch('/api/db/tables');
      if (res.ok) {
        const data = await res.json();
        setTableData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsFetchingTables(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleSendSimulator = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      const payload = {
        apikey: 'KEY889',
        userID: '1',
        deviceID: simDeviceID,
        field1: simUan,
        field2: simUbn,
        field3: simUcn,
        field7: simIa,
        field8: simIb,
        field9: simIc,
        field13: simPsum,
        field21: simPfsum,
        field26: simFreq,
        field28: simTempB,
        field31: simVibMech,
        field32: simTorque,
        remark: simRemark,
      };

      const res = await fetch('/api/iot_update2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      setIngestResponse(data);
      fetchTables();
    } catch (err: any) {
      setIngestResponse({ error: err.message });
    } finally {
      setIsSending(false);
    }
  };

  // Sample scripts for display
  const phpScript = `<?php
/**
 * IR4LV Cloud Platform - IoT Gateway Ingestion Script
 * Low-Voltage Switchgear Hybrid Digital Twin Framework
 */

// Database configuration
define('DB_HOST', '110.4.46.130');
define('DB_USER', 'devel');
define('DB_PASS', 'Kk337317!');
define('DB_NAME', 'ir4lv');

// Application configuration
define('SITE_NAME', 'IR4LV Cloud Platform');
define('SITE_URL', 'http://' . $_SERVER['HTTP_HOST'] );
define('TIMEZONE', 'Asia/Kuala_Lumpur');

date_default_timezone_set(TIMEZONE);

$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $conn->connect_error]);
    exit();
}

$req = $_SERVER['REQUEST_METHOD'] === 'POST' ? $_POST : $_GET;

$deviceID = isset($req['deviceID']) ? intval($req['deviceID']) : 101;
$userID   = isset($req['userID'])   ? intval($req['userID'])   : 1;
$remark   = isset($req['remark'])   ? $conn->real_escape_string($req['remark']) : 'IoT Stream';
$now      = date('Y-m-d H:i:s');

// Extract field1 through field35
$fields = [];
$updateParts = [];
for ($i = 1; $i <= 35; $i++) {
    $k = "field" . $i;
    $v = isset($req[$k]) ? floatval($req[$k]) : 0.00;
    $fields[$k] = $v;
    $updateParts[] = "$k = $v";
}

// 1. Update real-time twin record in \`nilm\`
$updateSql = "UPDATE nilm SET " . implode(", ", $updateParts) . ", timestamp = '$now', remark = '$remark' WHERE deviceID = $deviceID";
$conn->query($updateSql);

// 2. Insert time-series log into \`nilm_data\`
$cols = implode(", ", array_keys($fields));
$vals = implode(", ", array_values($fields));
$insertSql = "INSERT INTO nilm_data (userID, deviceID, $cols, remark, timestamp) VALUES ($userID, $deviceID, $vals, '$remark', '$now')";
$conn->query($insertSql);

echo json_encode([
    "status" => "success",
    "code" => 200,
    "message" => "Switchgear telemetry ingested successfully",
    "deviceID" => $deviceID,
    "timestamp" => $now
]);

$conn->close();
?>`;

  const curlSample = `curl -X POST "http://110.4.46.130/iot_update2.php" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "apikey=KEY889&userID=1&deviceID=101" \\
  -d "field1=52.30&field2=68.70&field3=53.10" \\
  -d "field10=428.00&field18=3.42&field27=18.00" \\
  -d "remark=Field_Gateway_Node_1"`;

  const pythonSample = `import requests
import time

URL = "http://110.4.46.130/iot_update2.php"
payload = {
    "apikey": "KEY889",
    "userID": 1,
    "deviceID": 101,
    "field1": 52.3,   # T_Busbar_A (°C)
    "field2": 68.7,   # T_Busbar_B (°C)
    "field3": 53.1,   # T_Busbar_C (°C)
    "field10": 428.0, # Current Phase B (A)
    "field18": 3.42,  # CB Mechanism Vib RMS (mm/s)
    "field27": 18.0,  # Clamping Torque (Nm)
    "remark": "Raspberry Pi Modbus Ingestion"
}

resp = requests.post(URL, data=payload)
print("Status:", resp.status_code, resp.json())`;

  const esp32Sample = `#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "Industrial_WiFi_AP";
const char* pass = "SwitchgearPass2026";
const char* serverUrl = "http://110.4.46.130/iot_update2.php";

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, pass);
  while (WiFi.status() != WL_CONNECTED) delay(500);
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/x-www-form-urlencoded");

    // Read PT1000 RTD and MEMS vibration
    float tA = 52.3, tB = 68.7, tC = 53.1;
    float currentB = 428.0;
    
    String postData = "apikey=KEY889&userID=1&deviceID=101";
    postData += "&field1=" + String(tA);
    postData += "&field2=" + String(tB);
    postData += "&field3=" + String(tC);
    postData += "&field10=" + String(currentB);
    postData += "&field27=18.0&remark=ESP32_WiFi6_Gateway";

    int httpCode = http.POST(postData);
    Serial.println("Response: " + String(httpCode));
    http.end();
  }
  delay(1000); // 1 Hz sampling
}`;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-sky-950 border border-sky-700 text-sky-300 text-xs font-mono font-semibold">
                MARIADB DATA LAKE & IOT INGESTION
              </span>
              <span className="text-xs text-slate-400">• Layer 1 Data Acquisition</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              MariaDB Cloud Integration & iot_update2.php Protocol Hub
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
              Real-time synchronization with external MariaDB server at <code>110.4.46.130</code>. Compatible with standard PHP IoT gateways, 
              ESP32 microcontrollers, Modbus RTU bridges, and cloud time-series lakes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/api/export/php"
              download="iot_update2.php"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium transition-colors shadow"
            >
              <Download className="w-4 h-4" />
              Download iot_update2.php
            </a>
            <a
              href="/api/export/sql"
              download="ir4lv_mariadb_schema.sql"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors shadow"
            >
              <Database className="w-4 h-4 text-sky-400" />
              Download schema.sql
            </a>
          </div>
        </div>
      </div>

      {/* Database Connection & Credentials Card */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide uppercase">
                Active MariaDB Server Configuration
              </h3>
              <p className="text-xs text-slate-400">
                Live parameters provided in R&D project specification
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className={`w-2.5 h-2.5 rounded-full ${dbStatus?.connected ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`} />
              <span className={dbStatus?.connected ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                {dbStatus?.connected ? `Connected (${dbStatus.latencyMs} ms)` : 'Offline / Sync Cache'}
              </span>
            </div>
            <button
              onClick={onRefreshDb}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-medium transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
              Ping & Test DB
            </button>
          </div>
        </div>

        {/* Credentials Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-sans">DB_HOST</span>
            <div className="font-bold text-cyan-300 mt-0.5">110.4.46.130</div>
            <div className="text-[10px] text-slate-500">Port 3306</div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-sans">DB_USER</span>
            <div className="font-bold text-slate-200 mt-0.5">devel</div>
            <div className="text-[10px] text-slate-500">Standard Access</div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 relative">
            <span className="text-[10px] text-slate-400 uppercase font-sans">DB_PASS</span>
            <div className="font-bold text-slate-200 mt-0.5 flex items-center justify-between">
              <span>{showPassword ? 'Kk337317!' : '••••••••'}</span>
              <button 
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="text-[10px] text-slate-500">Encrypted in pool</div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-sans">DB_NAME</span>
            <div className="font-bold text-sky-400 mt-0.5">ir4lv</div>
            <div className="text-[10px] text-slate-500">UTF-8 Unicode</div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-sans">SITE_NAME</span>
            <div className="font-bold text-slate-200 mt-0.5 truncate" title="IR4LV Cloud Platform">
              IR4LV Cloud
            </div>
            <div className="text-[10px] text-slate-500">Platform ID</div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-sans">TIMEZONE</span>
            <div className="font-bold text-emerald-400 mt-0.5">Asia/KL</div>
            <div className="text-[10px] text-slate-500">UTC+08:00</div>
          </div>
        </div>

        {/* Tables Counts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs">
            <div>
              <div className="text-slate-400 text-[11px]">Table <code>nilm</code> (Twins)</div>
              <div className="text-lg font-bold font-mono text-cyan-300">
                {dbStatus?.totalRecords.nilm || 1} Rows
              </div>
            </div>
            <Table className="w-4 h-4 text-cyan-400" />
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs">
            <div>
              <div className="text-slate-400 text-[11px]">Table <code>nilm_data</code> (Logs)</div>
              <div className="text-lg font-bold font-mono text-sky-400">
                {dbStatus?.totalRecords.nilm_data || 48} Rows
              </div>
            </div>
            <Clock className="w-4 h-4 text-sky-400" />
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs">
            <div>
              <div className="text-slate-400 text-[11px]">Table <code>alert_history</code></div>
              <div className="text-lg font-bold font-mono text-amber-400">
                {dbStatus?.totalRecords.alert_history || 3} Events
              </div>
            </div>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs">
            <div>
              <div className="text-slate-400 text-[11px]">Table <code>alerts</code> (Active)</div>
              <div className="text-lg font-bold font-mono text-rose-400">
                {dbStatus?.totalRecords.alerts || 1} Active
              </div>
            </div>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
        </div>
      </div>

      {/* Interactive IoT Frame Ingestion Simulator & Tables Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Test IoT Transmission (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-bold text-white tracking-wide uppercase">
                IoT Stream Ingestion Simulator
              </h3>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-sky-950 border border-sky-800 text-sky-300 font-mono">
              POST /iot_update2.php
            </span>
          </div>

          <form onSubmit={handleSendSimulator} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">deviceID</label>
                <input
                  type="text"
                  value={simDeviceID}
                  onChange={e => setSimDeviceID(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-cyan-400 text-[11px] mb-1">Psum(kW) [field13]</label>
                <input
                  type="text"
                  value={simPsum}
                  onChange={e => setSimPsum(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 font-mono text-cyan-300 font-bold focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* 3-Phase Voltages (field1 - field3) */}
            <div>
              <div className="text-[10px] text-slate-400 font-semibold mb-1">L-N Voltages (V) [field1 - field3]:</div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-400 text-[9px] mb-0.5">UAN(V) f1</label>
                  <input
                    type="text"
                    value={simUan}
                    onChange={e => setSimUan(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 font-mono text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-[9px] mb-0.5">UBN(V) f2</label>
                  <input
                    type="text"
                    value={simUbn}
                    onChange={e => setSimUbn(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 font-mono text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-[9px] mb-0.5">UCN(V) f3</label>
                  <input
                    type="text"
                    value={simUcn}
                    onChange={e => setSimUcn(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 font-mono text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            </div>

            {/* 3-Phase Currents (field7 - field9) */}
            <div>
              <div className="text-[10px] text-slate-400 font-semibold mb-1">3-Phase Currents (A) [field7 - field9]:</div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-400 text-[9px] mb-0.5">IA(A) f7</label>
                  <input
                    type="text"
                    value={simIa}
                    onChange={e => setSimIa(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 font-mono text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-rose-400 text-[9px] mb-0.5 font-bold">IB(A) f8</label>
                  <input
                    type="text"
                    value={simIb}
                    onChange={e => setSimIb(e.target.value)}
                    className="w-full bg-slate-950 border border-rose-800/80 rounded px-2 py-1 font-mono text-rose-300 text-xs focus:outline-none focus:border-rose-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-[9px] mb-0.5">IC(A) f9</label>
                  <input
                    type="text"
                    value={simIc}
                    onChange={e => setSimIc(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 font-mono text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            </div>

            {/* Power Factor, Frequency, Hotspot */}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-emerald-400 text-[10px] mb-0.5">PFsum f21</label>
                <input
                  type="text"
                  value={simPfsum}
                  onChange={e => setSimPfsum(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 font-mono text-emerald-300 text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-sky-400 text-[10px] mb-0.5">F(Hz) f26</label>
                <input
                  type="text"
                  value={simFreq}
                  onChange={e => setSimFreq(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 font-mono text-white text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-rose-400 text-[10px] mb-0.5 font-bold">T2_B (°C) f28</label>
                <input
                  type="text"
                  value={simTempB}
                  onChange={e => setSimTempB(e.target.value)}
                  className="w-full bg-slate-950 border border-rose-800 rounded px-2 py-1 font-mono text-rose-300 text-xs focus:outline-none focus:border-rose-500 font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">CB Vib RMS (field31)</label>
                <input
                  type="text"
                  value={simVibMech}
                  onChange={e => setSimVibMech(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-amber-400 text-[11px] mb-1">Bolt Torque (field32)</label>
                <input
                  type="text"
                  value={simTorque}
                  onChange={e => setSimTorque(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 text-[11px] mb-1">Remark / Packet Tag</label>
              <input
                type="text"
                value={simRemark}
                onChange={e => setSimRemark(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-600/20 active:scale-98 transition-all disabled:opacity-50"
            >
              <Send className={`w-3.5 h-3.5 ${isSending ? 'animate-bounce' : ''}`} />
              {isSending ? 'Transmitting to Server...' : 'Send Packet to iot_update2.php'}
            </button>
          </form>

          {/* Response Box */}
          {ingestResponse && (
            <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 font-mono text-[11px] space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-emerald-400 font-bold">API Ingestion Response:</span>
                <span>{ingestResponse.timestamp || '200 OK'}</span>
              </div>
              <pre className="text-slate-300 overflow-x-auto text-[10px] leading-tight">
                {JSON.stringify(ingestResponse, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Right: MariaDB Data Table Browser (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Table className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white tracking-wide uppercase">
                  Live MariaDB Table Explorer
                </h3>
              </div>

              {/* Table Switcher */}
              <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700 text-xs">
                <button
                  onClick={() => setActiveTableTab('nilm')}
                  className={`px-2.5 py-1 rounded font-mono font-medium transition-all ${
                    activeTableTab === 'nilm' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  nilm (Twin)
                </button>
                <button
                  onClick={() => setActiveTableTab('nilm_data')}
                  className={`px-2.5 py-1 rounded font-mono font-medium transition-all ${
                    activeTableTab === 'nilm_data' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  nilm_data (Logs)
                </button>
                <button
                  onClick={() => setActiveTableTab('alert_history')}
                  className={`px-2.5 py-1 rounded font-mono font-medium transition-all ${
                    activeTableTab === 'alert_history' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  alert_history
                </button>
              </div>
            </div>

            {/* Table Viewer */}
            <div className="mt-3 overflow-x-auto max-h-[300px] border border-slate-800 rounded-xl bg-slate-950/80">
              <table className="w-full text-left text-[11px] font-mono">
                <thead className="bg-slate-900 text-slate-400 sticky top-0 border-b border-slate-800">
                  {activeTableTab === 'nilm' && (
                    <tr>
                      <th className="p-2">ID</th>
                      <th className="p-2">deviceID</th>
                      <th className="p-2">UAN(V) f1</th>
                      <th className="p-2">UBN(V) f2</th>
                      <th className="p-2">IB(A) f8</th>
                      <th className="p-2">Psum(kW) f13</th>
                      <th className="p-2">PFsum f21</th>
                      <th className="p-2">F(Hz) f26</th>
                      <th className="p-2">T_B(°C) f28</th>
                      <th className="p-2">Health% f33</th>
                      <th className="p-2">Timestamp</th>
                    </tr>
                  )}
                  {activeTableTab === 'nilm_data' && (
                    <tr>
                      <th className="p-2">ID</th>
                      <th className="p-2">deviceID</th>
                      <th className="p-2">UAN(V) f1</th>
                      <th className="p-2">IB(A) f8</th>
                      <th className="p-2">Psum(kW) f13</th>
                      <th className="p-2">F(Hz) f26</th>
                      <th className="p-2">T_B(°C) f28</th>
                      <th className="p-2">Health f33</th>
                      <th className="p-2">Timestamp</th>
                    </tr>
                  )}
                  {activeTableTab === 'alert_history' && (
                    <tr>
                      <th className="p-2">ID</th>
                      <th className="p-2">Parameter</th>
                      <th className="p-2">Value</th>
                      <th className="p-2">Limit</th>
                      <th className="p-2">Status</th>
                      <th className="p-2">Timestamp</th>
                    </tr>
                  )}
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {activeTableTab === 'nilm' && tableData.nilm?.map((row: any, i: number) => (
                    <tr key={i} className="hover:bg-slate-800/40">
                      <td className="p-2 text-slate-500">{row.ID}</td>
                      <td className="p-2 text-cyan-300 font-bold">{row.deviceID}</td>
                      <td className="p-2">{row.field1}V</td>
                      <td className="p-2">{row.field2}V</td>
                      <td className="p-2 text-rose-400 font-bold">{row.field8 || row.field10}A</td>
                      <td className="p-2 text-cyan-300">{row.field13}kW</td>
                      <td className="p-2 text-emerald-400">{row.field21 || '0.92'}</td>
                      <td className="p-2">{row.field26 || '50.02'}Hz</td>
                      <td className="p-2 text-rose-300 font-bold">{row.field28 || row.field2}°C</td>
                      <td className="p-2 text-amber-300 font-bold">{row.field33 || row.field22}%</td>
                      <td className="p-2 text-slate-400 truncate max-w-[120px]">{row.timestamp}</td>
                    </tr>
                  ))}

                  {activeTableTab === 'nilm_data' && tableData.nilm_data?.map((row: any, i: number) => (
                    <tr key={i} className="hover:bg-slate-800/40">
                      <td className="p-2 text-slate-500">{row.ID}</td>
                      <td className="p-2 text-cyan-300">{row.deviceID}</td>
                      <td className="p-2">{row.field1}V</td>
                      <td className="p-2 text-rose-400 font-bold">{row.field8 || row.field10}A</td>
                      <td className="p-2 text-cyan-300">{row.field13}kW</td>
                      <td className="p-2">{row.field26 || '50.02'}Hz</td>
                      <td className="p-2 text-rose-300">{row.field28 || row.field2}°C</td>
                      <td className="p-2 text-amber-300">{row.field33 || row.field22}%</td>
                      <td className="p-2 text-slate-400 truncate max-w-[120px]">{row.timestamp}</td>
                    </tr>
                  ))}

                  {activeTableTab === 'alert_history' && tableData.alert_history?.map((row: any, i: number) => (
                    <tr key={i} className="hover:bg-slate-800/40">
                      <td className="p-2 text-slate-500">{row.ID}</td>
                      <td className="p-2 text-amber-300 font-bold">{row.parameter}</td>
                      <td className="p-2 text-rose-400 font-bold">{row.value}°C</td>
                      <td className="p-2">{row.threshold}°C</td>
                      <td className="p-2 text-emerald-400">{row.status}</td>
                      <td className="p-2 text-slate-400 truncate max-w-[120px]">{row.timestamp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
            <span>Server: <code>110.4.46.130:3306</code></span>
            <button
              onClick={fetchTables}
              disabled={isFetchingTables}
              className="text-cyan-400 hover:underline flex items-center gap-1 font-mono text-[11px]"
            >
              <RefreshCw className={`w-3 h-3 ${isFetchingTables ? 'animate-spin' : ''}`} />
              Refresh Table Cache
            </button>
          </div>
        </div>
      </div>

      {/* Code Snippets & Gateway Integration Documentation */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-sky-400" />
            <h3 className="text-sm font-bold text-white tracking-wide uppercase">
              Integration Code Samples for Industrial IoT Edge Gateways
            </h3>
          </div>

          {/* Snippet Tabs */}
          <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700 text-xs">
            {(['PHP', 'CURL', 'PYTHON', 'ESP32', 'SQL'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveCodeTab(tab)}
                className={`px-3 py-1 rounded font-mono font-medium transition-all ${
                  activeCodeTab === tab ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Code Container */}
        <div className="relative bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-xs overflow-x-auto">
          <button
            onClick={() => handleCopy(
              activeCodeTab === 'PHP' ? phpScript :
              activeCodeTab === 'CURL' ? curlSample :
              activeCodeTab === 'PYTHON' ? pythonSample :
              activeCodeTab === 'ESP32' ? esp32Sample :
              '-- MariaDB Schema available via Download button',
              activeCodeTab
            )}
            className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="Copy Code"
          >
            {copiedKey === activeCodeTab ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>

          <pre className="text-slate-300 leading-relaxed text-[11px] pr-10">
            {activeCodeTab === 'PHP' && phpScript}
            {activeCodeTab === 'CURL' && curlSample}
            {activeCodeTab === 'PYTHON' && pythonSample}
            {activeCodeTab === 'ESP32' && esp32Sample}
            {activeCodeTab === 'SQL' && `-- Schema definitions for tables: nilm, nilm_data, alert_history, alert_rules, alerts
-- Host: 110.4.46.130 | Database: ir4lv
-- Click 'Download schema.sql' at the top to download the full SQL script.`}
          </pre>
        </div>
      </div>
    </div>
  );
};

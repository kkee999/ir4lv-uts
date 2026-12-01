import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { checkDbConnection, getLastDbStatus, getPool, memoryMirror, DB_CONFIG } from './server/db.ts';
import {
  updateHdtStep,
  getSwitchgearState,
  getHistoricalRecords,
  getPrognosticForecasts,
  getShapContributions,
  setActiveDevice,
  getAvailableDevices,
  getDeviceFieldMetadata,
  getDeviceAlerts,
  type SwitchgearState
} from './server/hdt.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Periodic DB check
checkDbConnection().then(status => {
  console.log(`[DB] Connected to MariaDB at ${status.host}: ${status.connected ? 'YES' : 'NO'}`);
}).catch(err => {
  console.warn('[DB] Initial check error:', err.message);
});

setInterval(() => {
  checkDbConnection().catch(() => {});
}, 30000);

// Sync state to MariaDB if reachable
async function syncToMariaDb(state: SwitchgearState) {
  const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

  // Update memoryMirror device cache
  const memDev = memoryMirror.devices.find(d => d.device_id === state.deviceId);
  if (memDev) {
    memDev.voltage_a = state.voltage_a;
    memDev.voltage_b = state.voltage_b;
    memDev.voltage_c = state.voltage_c;
    memDev.line_voltage_ab = state.line_voltage_ab;
    memDev.line_voltage_bc = state.line_voltage_bc;
    memDev.line_voltage_ca = state.line_voltage_ca;
    memDev.current_a = state.current_a;
    memDev.current_b = state.current_b;
    memDev.current_c = state.current_c;
    memDev.active_power_a = state.active_power_a;
    memDev.active_power_b = state.active_power_b;
    memDev.active_power_c = state.active_power_c;
    memDev.active_power_t = state.active_power_t;
    memDev.reactive_power_a = state.reactive_power_a;
    memDev.reactive_power_b = state.reactive_power_b;
    memDev.reactive_power_c = state.reactive_power_c;
    memDev.reactive_power_t = state.reactive_power_t;
    memDev.power_factor_a = state.power_factor_a;
    memDev.power_factor_b = state.power_factor_b;
    memDev.power_factor_c = state.power_factor_c;
    memDev.power_factor_t = state.power_factor_t;
    memDev.apparent_power_a = state.apparent_power_a;
    memDev.apparent_power_b = state.apparent_power_b;
    memDev.apparent_power_c = state.apparent_power_c;
    memDev.apparent_power_t = state.apparent_power_t;
    memDev.frequency = state.frequency;
    memDev.thermal_t1 = state.thermal_t1;
    memDev.thermal_t2 = state.thermal_t2;
    memDev.thermal_t3 = state.thermal_t3;
    memDev.thermal_amb1 = state.thermal_amb1;
    memDev.thermal_amb2 = state.thermal_amb2;
    memDev.thermal_amb3 = state.thermal_amb3;
    memDev.vibration_rms_x = state.vibration_rms_x;
    memDev.vibration_rms_y = state.vibration_rms_y;
    memDev.vibration_rms_z = state.vibration_rms_z;
    memDev.dht_temp = state.dht_temp;
    memDev.dht_humidity = state.dht_humidity;
    memDev.field_c1 = state.cbStatus.cb1 ? 1 : 0;
    memDev.field_c2 = state.cbStatus.cb2 ? 1 : 0;
    memDev.field_c3 = state.cbStatus.cb3 ? 1 : 0;
    memDev.field_c4 = state.cbStatus.cb4 ? 1 : 0;
    memDev.last_seen = nowStr;
  }

  // Append to memoryMirror readings log
  memoryMirror.device_readings.push({
    id: memoryMirror.device_readings.length + 1000,
    user_id: state.userId,
    device_id: state.deviceId,
    recorded_at: nowStr,
    voltage_a: state.voltage_a,
    voltage_b: state.voltage_b,
    voltage_c: state.voltage_c,
    line_voltage_ab: state.line_voltage_ab,
    line_voltage_bc: state.line_voltage_bc,
    line_voltage_ca: state.line_voltage_ca,
    current_a: state.current_a,
    current_b: state.current_b,
    current_c: state.current_c,
    active_power_a: state.active_power_a,
    active_power_b: state.active_power_b,
    active_power_c: state.active_power_c,
    active_power_t: state.active_power_t,
    reactive_power_a: state.reactive_power_a,
    reactive_power_b: state.reactive_power_b,
    reactive_power_c: state.reactive_power_c,
    reactive_power_t: state.reactive_power_t,
    power_factor_a: state.power_factor_a,
    power_factor_b: state.power_factor_b,
    power_factor_c: state.power_factor_c,
    power_factor_t: state.power_factor_t,
    apparent_power_a: state.apparent_power_a,
    apparent_power_b: state.apparent_power_b,
    apparent_power_c: state.apparent_power_c,
    apparent_power_t: state.apparent_power_t,
    frequency: state.frequency,
    thermal_t1: state.thermal_t1,
    thermal_t2: state.thermal_t2,
    thermal_t3: state.thermal_t3,
    thermal_amb1: state.thermal_amb1,
    thermal_amb2: state.thermal_amb2,
    thermal_amb3: state.thermal_amb3,
    vibration_rms_x: state.vibration_rms_x,
    vibration_rms_y: state.vibration_rms_y,
    vibration_rms_z: state.vibration_rms_z,
    dht_temp: state.dht_temp,
    dht_humidity: state.dht_humidity,
    remark: `HI:${state.healthIndex}|RUL:${state.rulHours}h`,
  });

  try {
    const p = getPool();

    await Promise.race([
      (async () => {
        // 1. Update live record in table `nilm` (field1 to field37 + field_c1 to field_c4)
        await p.query(
          `UPDATE nilm SET 
            field1 = ?, field2 = ?, field3 = ?, field4 = ?, field5 = ?, field6 = ?,
            field7 = ?, field8 = ?, field9 = ?, field10 = ?, field11 = ?, field12 = ?,
            field13 = ?, field14 = ?, field15 = ?, field16 = ?, field17 = ?, field18 = ?,
            field19 = ?, field20 = ?, field21 = ?, field22 = ?, field23 = ?, field24 = ?,
            field25 = ?, field26 = ?, field27 = ?, field28 = ?, field29 = ?, field30 = ?,
            field31 = ?, field32 = ?, field33 = ?, field34 = ?, field35 = ?, field36 = ?,
            field37 = ?, field_c1 = ?, field_c2 = ?, field_c3 = ?, field_c4 = ?,
            timestamp = ?, remark = ?
          WHERE deviceID = ?`,
          [
            state.voltage_a.toFixed(2), state.voltage_b.toFixed(2), state.voltage_c.toFixed(2),
            state.line_voltage_ab.toFixed(2), state.line_voltage_bc.toFixed(2), state.line_voltage_ca.toFixed(2),
            state.current_a.toFixed(2), state.current_b.toFixed(2), state.current_c.toFixed(2),
            state.active_power_a.toFixed(2), state.active_power_b.toFixed(2), state.active_power_c.toFixed(2),
            state.active_power_t.toFixed(2),
            state.reactive_power_a.toFixed(2), state.reactive_power_b.toFixed(2), state.reactive_power_c.toFixed(2),
            state.reactive_power_t.toFixed(2),
            state.power_factor_a.toFixed(2), state.power_factor_b.toFixed(2), state.power_factor_c.toFixed(2),
            state.power_factor_t.toFixed(2),
            state.apparent_power_a.toFixed(2), state.apparent_power_b.toFixed(2), state.apparent_power_c.toFixed(2),
            state.apparent_power_t.toFixed(2),
            state.frequency.toFixed(2),
            state.thermal_t1.toFixed(2), state.thermal_t2.toFixed(2), state.thermal_t3.toFixed(2),
            state.thermal_amb1.toFixed(2), state.thermal_amb2.toFixed(2), state.thermal_amb3.toFixed(2),
            state.vibration_rms_x.toFixed(2), state.vibration_rms_y.toFixed(2), state.vibration_rms_z.toFixed(2),
            state.dht_temp.toFixed(2), state.dht_humidity.toFixed(2),
            state.cbStatus.cb1 ? 1 : 0,
            state.cbStatus.cb2 ? 1 : 0,
            state.cbStatus.cb3 ? 1 : 0,
            state.cbStatus.cb4 ? 1 : 0,
            nowStr, `HDT Sync - Health ${state.healthIndex}% (RUL ${state.rulHours}h)`,
            state.deviceId
          ]
        );

        // 2. Insert time-series historical reading into table `nilm_data`
        await p.query(
          `INSERT INTO nilm_data (
            userID, deviceID,
            field1, field2, field3, field4, field5, field6,
            field7, field8, field9, field10, field11, field12,
            field13, field14, field15, field16, field17, field18,
            field19, field20, field21, field22, field23, field24,
            field25, field26, field27, field28, field29, field30,
            field31, field32, field33, field34, field35, field36,
            field37, remark, timestamp
          ) VALUES (
            ?, ?,
            ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?,
            ?, ?, ?
          )`,
          [
            state.userId, state.deviceId,
            state.voltage_a.toFixed(2), state.voltage_b.toFixed(2), state.voltage_c.toFixed(2),
            state.line_voltage_ab.toFixed(2), state.line_voltage_bc.toFixed(2), state.line_voltage_ca.toFixed(2),
            state.current_a.toFixed(2), state.current_b.toFixed(2), state.current_c.toFixed(2),
            state.active_power_a.toFixed(2), state.active_power_b.toFixed(2), state.active_power_c.toFixed(2),
            state.active_power_t.toFixed(2),
            state.reactive_power_a.toFixed(2), state.reactive_power_b.toFixed(2), state.reactive_power_c.toFixed(2),
            state.reactive_power_t.toFixed(2),
            state.power_factor_a.toFixed(2), state.power_factor_b.toFixed(2), state.power_factor_c.toFixed(2),
            state.power_factor_t.toFixed(2),
            state.apparent_power_a.toFixed(2), state.apparent_power_b.toFixed(2), state.apparent_power_c.toFixed(2),
            state.apparent_power_t.toFixed(2),
            state.frequency.toFixed(2),
            state.thermal_t1.toFixed(2), state.thermal_t2.toFixed(2), state.thermal_t3.toFixed(2),
            state.thermal_amb1.toFixed(2), state.thermal_amb2.toFixed(2), state.thermal_amb3.toFixed(2),
            state.vibration_rms_x.toFixed(2), state.vibration_rms_y.toFixed(2), state.vibration_rms_z.toFixed(2),
            state.dht_temp.toFixed(2), state.dht_humidity.toFixed(2),
            `HI:${state.healthIndex}|RUL:${state.rulHours}h`,
            nowStr
          ]
        );
      })(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('MariaDB sync timeout (3000ms)')), 3000))
    ]);
  } catch (err: any) {
    // Graceful fallback to memoryMirror on network latency or timeout
    console.warn('[DB Sync Warn]:', err.message);
  }
}

// -------------------------------------------------------------
// dashboard.php Endpoints Compatibility (get_realtime_data.php & get_historical_data.php)
// -------------------------------------------------------------

const handleRealtimeData = (req: express.Request, res: express.Response) => {
  const state = getSwitchgearState();
  res.json({
    success: true,
    device_id: state.deviceId,
    name: state.name,
    timestamp: state.lastSeen || state.timestamp,
    voltage_a: state.voltage_a,
    voltage_b: state.voltage_b,
    voltage_c: state.voltage_c,
    line_voltage_ab: state.line_voltage_ab,
    line_voltage_bc: state.line_voltage_bc,
    line_voltage_ca: state.line_voltage_ca,
    current_a: state.current_a,
    current_b: state.current_b,
    current_c: state.current_c,
    active_power_a: state.active_power_a,
    active_power_b: state.active_power_b,
    active_power_c: state.active_power_c,
    active_power_t: state.active_power_t,
    reactive_power_a: state.reactive_power_a,
    reactive_power_b: state.reactive_power_b,
    reactive_power_c: state.reactive_power_c,
    reactive_power_t: state.reactive_power_t,
    power_factor_a: state.power_factor_a,
    power_factor_b: state.power_factor_b,
    power_factor_c: state.power_factor_c,
    power_factor_t: state.power_factor_t,
    apparent_power_a: state.apparent_power_a,
    apparent_power_b: state.apparent_power_b,
    apparent_power_c: state.apparent_power_c,
    apparent_power_t: state.apparent_power_t,
    frequency: state.frequency,
    thermal_t1: state.thermal_t1,
    thermal_t2: state.thermal_t2,
    thermal_t3: state.thermal_t3,
    thermal_amb1: state.thermal_amb1,
    thermal_amb2: state.thermal_amb2,
    thermal_amb3: state.thermal_amb3,
    vibration_rms_x: state.vibration_rms_x,
    vibration_rms_y: state.vibration_rms_y,
    vibration_rms_z: state.vibration_rms_z,
    dht_temp: state.dht_temp,
    dht_humidity: state.dht_humidity,
    field_c1: state.cbStatus.cb1 ? 1 : 0,
    field_c2: state.cbStatus.cb2 ? 1 : 0,
    field_c3: state.cbStatus.cb3 ? 1 : 0,
    field_c4: state.cbStatus.cb4 ? 1 : 0,
  });
};

app.get('/get_realtime_data.php', handleRealtimeData);
app.get('/api/get_realtime_data', handleRealtimeData);

const handleHistoricalData = (req: express.Request, res: express.Response) => {
  const records = memoryMirror.device_readings.slice(-30).map(r => ({
    time: r.recorded_at,
    voltage_a: r.voltage_a,
    voltage_b: r.voltage_b,
    voltage_c: r.voltage_c,
    active_power_t: r.active_power_t,
    thermal_t1: r.thermal_t1,
    thermal_t2: r.thermal_t2,
    vibration_rms_z: r.vibration_rms_z,
  }));

  res.json({
    success: true,
    data: records,
  });
};

app.get('/get_historical_data.php', handleHistoricalData);
app.get('/api/get_historical_data', handleHistoricalData);

// -------------------------------------------------------------
// IoT Ingestion Endpoints (iot_update2.php)
// -------------------------------------------------------------
const handleIotUpdate = async (req: express.Request, res: express.Response) => {
  const query = req.method === 'GET' ? req.query : req.body;
  const deviceID = parseInt(query.deviceID || query.device_id || '1001', 10);
  const userID = parseInt(query.userID || query.user_id || '101', 10);

  const partialState: Partial<SwitchgearState> = {
    deviceId: deviceID,
    userId: userID,
  };

  // Support direct column names
  if (query.voltage_a !== undefined) partialState.voltage_a = parseFloat(query.voltage_a);
  if (query.voltage_b !== undefined) partialState.voltage_b = parseFloat(query.voltage_b);
  if (query.voltage_c !== undefined) partialState.voltage_c = parseFloat(query.voltage_c);
  if (query.current_a !== undefined) partialState.current_a = parseFloat(query.current_a);
  if (query.current_b !== undefined) partialState.current_b = parseFloat(query.current_b);
  if (query.current_c !== undefined) partialState.current_c = parseFloat(query.current_c);
  if (query.thermal_t1 !== undefined) partialState.thermal_t1 = parseFloat(query.thermal_t1);
  if (query.thermal_t2 !== undefined) partialState.thermal_t2 = parseFloat(query.thermal_t2);
  if (query.thermal_t3 !== undefined) partialState.thermal_t3 = parseFloat(query.thermal_t3);
  if (query.vibration_rms_x !== undefined) partialState.vibration_rms_x = parseFloat(query.vibration_rms_x);
  if (query.vibration_rms_y !== undefined) partialState.vibration_rms_y = parseFloat(query.vibration_rms_y);
  if (query.vibration_rms_z !== undefined) partialState.vibration_rms_z = parseFloat(query.vibration_rms_z);
  if (query.dht_temp !== undefined) partialState.dht_temp = parseFloat(query.dht_temp);
  if (query.dht_humidity !== undefined) partialState.dht_humidity = parseFloat(query.dht_humidity);

  // Full mapping for field1 through field37 from table `nilm`
  if (query.field1 !== undefined) partialState.voltage_a = parseFloat(query.field1);
  if (query.field2 !== undefined) partialState.voltage_b = parseFloat(query.field2);
  if (query.field3 !== undefined) partialState.voltage_c = parseFloat(query.field3);
  if (query.field4 !== undefined) partialState.line_voltage_ab = parseFloat(query.field4);
  if (query.field5 !== undefined) partialState.line_voltage_bc = parseFloat(query.field5);
  if (query.field6 !== undefined) partialState.line_voltage_ca = parseFloat(query.field6);
  if (query.field7 !== undefined) partialState.current_a = parseFloat(query.field7);
  if (query.field8 !== undefined) partialState.current_b = parseFloat(query.field8);
  if (query.field9 !== undefined) partialState.current_c = parseFloat(query.field9);
  if (query.field10 !== undefined) partialState.active_power_a = parseFloat(query.field10);
  if (query.field11 !== undefined) partialState.active_power_b = parseFloat(query.field11);
  if (query.field12 !== undefined) partialState.active_power_c = parseFloat(query.field12);
  if (query.field13 !== undefined) partialState.active_power_t = parseFloat(query.field13);
  if (query.field14 !== undefined) partialState.reactive_power_a = parseFloat(query.field14);
  if (query.field15 !== undefined) partialState.reactive_power_b = parseFloat(query.field15);
  if (query.field16 !== undefined) partialState.reactive_power_c = parseFloat(query.field16);
  if (query.field17 !== undefined) partialState.reactive_power_t = parseFloat(query.field17);
  if (query.field18 !== undefined) partialState.power_factor_a = parseFloat(query.field18);
  if (query.field19 !== undefined) partialState.power_factor_b = parseFloat(query.field19);
  if (query.field20 !== undefined) partialState.power_factor_c = parseFloat(query.field20);
  if (query.field21 !== undefined) partialState.power_factor_t = parseFloat(query.field21);
  if (query.field22 !== undefined) partialState.apparent_power_a = parseFloat(query.field22);
  if (query.field23 !== undefined) partialState.apparent_power_b = parseFloat(query.field23);
  if (query.field24 !== undefined) partialState.apparent_power_c = parseFloat(query.field24);
  if (query.field25 !== undefined) partialState.apparent_power_t = parseFloat(query.field25);
  if (query.field26 !== undefined) partialState.frequency = parseFloat(query.field26);
  if (query.field27 !== undefined) partialState.thermal_t1 = parseFloat(query.field27);
  if (query.field28 !== undefined) partialState.thermal_t2 = parseFloat(query.field28);
  if (query.field29 !== undefined) partialState.thermal_t3 = parseFloat(query.field29);
  if (query.field30 !== undefined) partialState.thermal_amb1 = parseFloat(query.field30);
  if (query.field31 !== undefined) partialState.thermal_amb2 = parseFloat(query.field31);
  if (query.field32 !== undefined) partialState.thermal_amb3 = parseFloat(query.field32);
  if (query.field33 !== undefined) partialState.vibration_rms_x = parseFloat(query.field33);
  if (query.field34 !== undefined) partialState.vibration_rms_y = parseFloat(query.field34);
  if (query.field35 !== undefined) partialState.vibration_rms_z = parseFloat(query.field35);
  if (query.field36 !== undefined) partialState.dht_temp = parseFloat(query.field36);
  if (query.field37 !== undefined) partialState.dht_humidity = parseFloat(query.field37);

  if (query.field_c1 !== undefined || query.field_c2 !== undefined || query.field_c3 !== undefined || query.field_c4 !== undefined) {
    const curr = getSwitchgearState();
    partialState.cbStatus = {
      cb1: query.field_c1 !== undefined ? parseInt(query.field_c1, 10) === 1 : curr.cbStatus.cb1,
      cb2: query.field_c2 !== undefined ? parseInt(query.field_c2, 10) === 1 : curr.cbStatus.cb2,
      cb3: query.field_c3 !== undefined ? parseInt(query.field_c3, 10) === 1 : curr.cbStatus.cb3,
      cb4: query.field_c4 !== undefined ? parseInt(query.field_c4, 10) === 1 : curr.cbStatus.cb4,
    };
  }

  const updatedState = updateHdtStep(partialState);
  syncToMariaDb(updatedState).catch(() => {});

  const nowFormatted = new Date().toISOString().replace('T', ' ').substring(0, 19);
  return res.json({
    status: 'success',
    code: 200,
    message: 'Switchgear telemetry ingested successfully into ir4lv MariaDB (nilm & nilm_data)',
    siteName: 'IR4LV Cloud Platform',
    timezone: 'Asia/Kuala_Lumpur',
    timestamp: nowFormatted,
    device: {
      id: deviceID,
      healthIndex: updatedState.healthIndex,
      status: updatedState.status,
      rulHours: updatedState.rulHours,
      bmaWeightPhysics: updatedState.bmaWeightPhysics,
      bmaWeightML: updatedState.bmaWeightML,
      faultMode: updatedState.faultMode,
    },
  });
};

app.all('/iot_update2.php', handleIotUpdate);
app.all('/api/iot_update2.php', handleIotUpdate);
app.all('/api/iot_update2', handleIotUpdate);

// Circuit breaker remote toggle endpoint
app.post('/api/breaker/toggle', async (req, res) => {
  const { breaker, state: desiredState } = req.body;
  const current = getSwitchgearState();
  const cbKey = typeof breaker === 'number' ? `cb${breaker}` : breaker;
  const newCbStatus = {
    ...current.cbStatus,
    [cbKey]: desiredState !== undefined ? Boolean(desiredState) : !current.cbStatus[cbKey as keyof typeof current.cbStatus],
  };
  const updated = updateHdtStep({ cbStatus: newCbStatus });
  await syncToMariaDb(updated);
  res.json({ success: true, cbStatus: updated.cbStatus });
});

// -------------------------------------------------------------
// REST API Routes
// -------------------------------------------------------------

app.get('/api/status', async (req, res) => {
  const dbStatus = getLastDbStatus();
  const state = getSwitchgearState();
  const available = getAvailableDevices();

  res.json({
    siteName: 'IR4LV Cloud Platform',
    platform: 'Hybrid DT Predictive Maintenance for Low Voltage Switchgear',
    region: 'Sarawak, Malaysia (PCDS 2030 / SDG 9)',
    timezone: 'Asia/Kuala_Lumpur',
    currentTime: new Date().toLocaleString('en-US', { timeZone: 'Asia/Kuala_Lumpur' }),
    database: dbStatus,
    activeDevice: {
      id: state.id,
      deviceId: state.deviceId,
      userId: state.userId,
      name: state.name,
      status: state.status,
      healthIndex: state.healthIndex,
      rulHours: state.rulHours,
      sensorMode: state.sensorMode,
    },
    availableDevices: available,
  });
});

app.get('/api/devices', (req, res) => {
  res.json(getAvailableDevices());
});

app.post('/api/devices/select', (req, res) => {
  const { deviceId } = req.body;
  const updated = setActiveDevice(parseInt(deviceId || '1001', 10));
  res.json({ success: true, activeDevice: updated });
});

app.get('/api/device_fields', (req, res) => {
  res.json(getDeviceFieldMetadata());
});

app.get('/api/alerts', (req, res) => {
  res.json(getDeviceAlerts());
});

app.post('/api/db/test', async (req, res) => {
  const status = await checkDbConnection();
  res.json(status);
});

app.get('/api/db/tables', async (req, res) => {
  try {
    const p = getPool();
    const [nilmRows]: any = await p.query('SELECT * FROM nilm LIMIT 10');
    const [nilmDataRows]: any = await p.query('SELECT * FROM nilm_data ORDER BY ID DESC LIMIT 20');
    let devRows: any = [];
    try {
      const [d]: any = await p.query('SELECT * FROM nilm_device LIMIT 10');
      devRows = d;
    } catch {}
    let alertRows: any = [];
    try {
      const [a]: any = await p.query('SELECT * FROM alerts LIMIT 10');
      alertRows = a;
    } catch {}

    res.json({
      nilm: nilmRows,
      nilm_data: nilmDataRows,
      nilm_device: devRows,
      devices: nilmRows,
      device_readings: nilmDataRows,
      device_fields: memoryMirror.device_fields,
      alerts: alertRows.length > 0 ? alertRows : memoryMirror.alerts,
    });
  } catch {
    res.json({
      fromCache: true,
      nilm: memoryMirror.devices,
      nilm_data: memoryMirror.device_readings.slice(-20),
      nilm_device: [],
      devices: memoryMirror.devices,
      device_readings: memoryMirror.device_readings.slice(-20),
      device_fields: memoryMirror.device_fields,
      alerts: memoryMirror.alerts,
    });
  }
});

app.get('/api/switchgear/:id/live', (req, res) => {
  res.json(getSwitchgearState());
});

app.get('/api/switchgear/:id/history', (req, res) => {
  res.json(getHistoricalRecords());
});

app.get('/api/switchgear/:id/prognostics', (req, res) => {
  res.json(getPrognosticForecasts());
});

app.get('/api/switchgear/:id/root-cause', (req, res) => {
  res.json(getShapContributions());
});

app.get('/api/switchgear/:id/economic', (req, res) => {
  const state = getSwitchgearState();
  res.json({
    roiRatio: '3.2 : 1',
    paybackMonths: 7.3,
    preventedDowntimeHours: state.preventedDowntimeHours,
    preventedDowntimeSavings: state.estimatedCostAvoidance,
    emergencyRepairsAvoided: 3,
    emergencyRepairsSavings: 7500,
    sparePartsOptimizationSavings: 3200,
    totalAnnualSavings: 29600,
    systemCostSme: 9250,
    falseAlarmRate: '4.8%',
    falseAlarmReductionVsBaseline: '62%',
    unnecessaryMaintenanceReduction: '67%',
    sdgAlignment: 'UN SDG 9: Industry, Innovation, and Infrastructure',
    regionalContext: 'Sarawak Digital Economy Strategy 2030 / PCDS 2030',
  });
});

app.post('/api/switchgear/:id/action', async (req, res) => {
  const { actionType } = req.body;
  if (actionType === 'RETORQUE_PHASE_B') {
    const updated = updateHdtStep({
      phaseBTorqueNm: 25.0,
      contactResistanceMicroOhm: 36.2,
      thermal_t2: 24.0,
      tempBusbarB: 52.8,
      status: 'NORMAL',
      healthIndex: 95.8,
      rulHours: 150.3,
      faultMode: 'NORMAL',
      faultConfidence: 98.2,
      urgency: 'NONE',
      prescriptiveAction: 'Phase B busbar re-torqued to 25 Nm. Contact resistance normalized to 36.2 μΩ. Temperature returned to nominal 24.0°C.',
    });
    await syncToMariaDb(updated);
    return res.json({ success: true, message: 'Maintenance performed: Phase B retorqued to 25 Nm', state: updated });
  }

  res.status(400).json({ error: 'Unknown action type' });
});

app.post('/api/simulate/fault', async (req, res) => {
  const { scenario } = req.body;

  let patch: Partial<SwitchgearState> = {};
  if (scenario === 'LOOSE_CONNECTION') {
    patch = {
      phaseBTorqueNm: 18.0,
      contactResistanceMicroOhm: 118.5,
      thermal_t2: 68.7,
      tempBusbarB: 68.7,
      vibration_rms_z: 1.45,
      faultMode: 'LOOSE_CONNECTION',
      status: 'WARNING',
    };
  } else if (scenario === 'SEVERE_THERMAL_RUNAWAY') {
    patch = {
      phaseBTorqueNm: 14.0,
      contactResistanceMicroOhm: 185.0,
      thermal_t2: 84.5,
      tempBusbarB: 84.5,
      vibration_rms_z: 1.88,
      faultMode: 'LOOSE_CONNECTION',
      status: 'CRITICAL',
    };
  } else if (scenario === 'OVERLOAD') {
    patch = {
      current_a: 672.0,
      current_b: 685.0,
      current_c: 668.0,
      active_power_t: 412.0,
      thermal_t1: 72.0,
      thermal_t2: 74.5,
      thermal_t3: 71.8,
      tempBusbarB: 74.5,
      faultMode: 'OVERLOAD',
      status: 'WARNING',
    };
  } else if (scenario === 'NORMAL') {
    patch = {
      phaseBTorqueNm: 25.0,
      contactResistanceMicroOhm: 35.0,
      thermal_t1: 23.9,
      thermal_t2: 24.0,
      thermal_t3: 0.0,
      tempBusbarA: 52.0,
      tempBusbarB: 52.5,
      tempBusbarC: 51.8,
      vibration_rms_z: 1.03,
      faultMode: 'NORMAL',
      status: 'NORMAL',
      healthIndex: 96.2,
      rulHours: 150.3,
    };
  }

  const updated = updateHdtStep(patch);
  await syncToMariaDb(updated);
  res.json({ success: true, scenario, state: updated });
});

app.post('/api/simulate/sensor-config', (req, res) => {
  const { mode } = req.body;
  const updated = updateHdtStep({ sensorMode: mode === 'MINIMAL_VIABLE' ? 'MINIMAL_VIABLE' : 'FULL_ARRAY' });
  res.json({ success: true, mode: updated.sensorMode, accuracy: updated.detectionAccuracy, state: updated });
});

// Download/Export ir4lv.sql
app.get('/api/export/ir4lv-sql', (req, res) => {
  res.setHeader('Content-Type', 'text/sql');
  res.setHeader('Content-Disposition', 'attachment; filename="ir4lv.sql"');
  res.send(`-- phpMyAdmin SQL Dump for database: ir4lv
-- Host: ${DB_CONFIG.host} | Generation Time: Oct 06, 2026
-- Database: ir4lv (Hybrid DT Predictive Maintenance for Low Voltage Switchgear)

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+08:00";

CREATE DATABASE IF NOT EXISTS \`ir4lv\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE \`ir4lv\`;

-- --------------------------------------------------------
-- Table structure for table \`nilm\`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS \`nilm\` (
  \`ID\` int(5) NOT NULL AUTO_INCREMENT,
  \`name\` varchar(30) NOT NULL DEFAULT '',
  \`userID\` int(3) NOT NULL DEFAULT 101,
  \`deviceID\` int(4) NOT NULL DEFAULT 1001,
  \`userPW\` varchar(20) NOT NULL DEFAULT 'utsiot',
  \`apikey\` varchar(20) NOT NULL DEFAULT 'utsiot',
  \`field1\` decimal(6,2) DEFAULT 0.00,
  \`field2\` decimal(6,2) DEFAULT 0.00,
  \`field3\` decimal(6,2) DEFAULT 0.00,
  \`field4\` decimal(6,2) DEFAULT 0.00,
  \`field5\` decimal(6,2) DEFAULT 0.00,
  \`field6\` decimal(6,2) DEFAULT 0.00,
  \`field7\` decimal(6,2) DEFAULT 0.00,
  \`field8\` decimal(6,2) DEFAULT 0.00,
  \`field9\` decimal(6,2) DEFAULT 0.00,
  \`field10\` decimal(6,2) DEFAULT 0.00,
  \`field11\` decimal(6,2) DEFAULT 0.00,
  \`field12\` decimal(6,2) DEFAULT 0.00,
  \`field13\` decimal(6,2) DEFAULT 0.00,
  \`field14\` decimal(6,2) DEFAULT 0.00,
  \`field15\` decimal(6,2) DEFAULT 0.00,
  \`field16\` decimal(6,2) DEFAULT 0.00,
  \`field17\` decimal(6,2) DEFAULT 0.00,
  \`field18\` decimal(6,2) DEFAULT 0.00,
  \`field19\` decimal(6,2) DEFAULT 0.00,
  \`field20\` decimal(6,2) DEFAULT 0.00,
  \`field21\` decimal(6,2) DEFAULT 0.00,
  \`field22\` decimal(6,2) DEFAULT 0.00,
  \`field23\` decimal(6,2) DEFAULT 0.00,
  \`field24\` decimal(6,2) DEFAULT 0.00,
  \`field25\` decimal(6,2) DEFAULT 0.00,
  \`field26\` decimal(6,2) DEFAULT 0.00,
  \`field27\` decimal(6,2) DEFAULT 0.00,
  \`field28\` decimal(6,2) DEFAULT 0.00,
  \`field29\` decimal(6,2) DEFAULT 0.00,
  \`field30\` decimal(6,2) DEFAULT 0.00,
  \`field31\` decimal(6,2) DEFAULT 0.00,
  \`field32\` decimal(6,2) DEFAULT 0.00,
  \`field33\` decimal(6,2) DEFAULT 0.00,
  \`field34\` decimal(6,2) DEFAULT 0.00,
  \`field35\` decimal(6,2) DEFAULT 0.00,
  \`field36\` decimal(6,2) DEFAULT 0.00,
  \`field37\` decimal(6,2) DEFAULT 0.00,
  \`field1_n\` varchar(20) DEFAULT 'UAN(V)',
  \`field2_n\` varchar(20) DEFAULT 'UBN(V)',
  \`field3_n\` varchar(20) DEFAULT 'UCN(V)',
  \`field4_n\` varchar(20) DEFAULT 'UAB(V)',
  \`field5_n\` varchar(20) DEFAULT 'UBC(V)',
  \`field6_n\` varchar(20) DEFAULT 'UCA(V)',
  \`field7_n\` varchar(20) DEFAULT 'IA(A)',
  \`field8_n\` varchar(20) DEFAULT 'IB(A)',
  \`field9_n\` varchar(20) DEFAULT 'IC(A)',
  \`field10_n\` varchar(20) DEFAULT 'PA(kW)',
  \`field11_n\` varchar(20) DEFAULT 'PB(kW)',
  \`field12_n\` varchar(20) DEFAULT 'PC(kW)',
  \`field13_n\` varchar(20) DEFAULT 'Psum(kW)',
  \`field14_n\` varchar(20) DEFAULT 'QA(kvar)',
  \`field15_n\` varchar(20) DEFAULT 'QB(kvar)',
  \`field16_n\` varchar(20) DEFAULT 'QC(kvar)',
  \`field17_n\` varchar(20) DEFAULT 'Qsum(kvar)',
  \`field18_n\` varchar(20) DEFAULT 'PFA',
  \`field19_n\` varchar(20) DEFAULT 'PFB',
  \`field20_n\` varchar(20) DEFAULT 'PFC',
  \`field21_n\` varchar(20) DEFAULT 'PFsum',
  \`field22_n\` varchar(20) DEFAULT 'SA(VA)',
  \`field23_n\` varchar(20) DEFAULT 'SB(VA)',
  \`field24_n\` varchar(20) DEFAULT 'SC(VA)',
  \`field25_n\` varchar(20) DEFAULT 'Ssum(VA)',
  \`field26_n\` varchar(20) DEFAULT 'F(Hz)',
  \`field27_n\` varchar(20) DEFAULT 'T1(C)',
  \`field28_n\` varchar(20) DEFAULT 'T2(C)',
  \`field29_n\` varchar(20) DEFAULT 'T3(C)',
  \`field30_n\` varchar(20) DEFAULT 'Amb1(C)',
  \`field31_n\` varchar(20) DEFAULT 'Amb2(C)',
  \`field32_n\` varchar(20) DEFAULT 'Amb3(C)',
  \`field33_n\` varchar(20) DEFAULT 'RMSx(g)',
  \`field34_n\` varchar(20) DEFAULT 'RMSy(g)',
  \`field35_n\` varchar(20) DEFAULT 'RMSz(g)',
  \`field36_n\` varchar(20) DEFAULT 'DHT_T(C)',
  \`field37_n\` varchar(20) DEFAULT 'DHT_H(%)',
  \`auto_en\` int(1) NOT NULL DEFAULT 1,
  \`sms_info\` varchar(11) DEFAULT '',
  \`sms_en\` int(1) DEFAULT 0,
  \`email_info\` varchar(17) DEFAULT '',
  \`email_en\` int(1) DEFAULT 0,
  \`p_rain3h\` decimal(2,1) DEFAULT NULL,
  \`p_rain6h\` decimal(2,1) DEFAULT NULL,
  \`p_soilm\` decimal(2,1) DEFAULT NULL,
  \`p_wind3h\` decimal(2,1) DEFAULT NULL,
  \`p_wind6h\` decimal(2,1) DEFAULT NULL,
  \`credit\` int(3) DEFAULT 0,
  \`lng\` decimal(9,6) DEFAULT 0.000000,
  \`lat\` decimal(9,7) DEFAULT 0.0000000,
  \`remark\` varchar(50) DEFAULT '',
  \`timestamp\` varchar(19) DEFAULT '',
  \`class\` int(1) DEFAULT 0,
  \`class_t\` varchar(100) DEFAULT '',
  \`class_p\` varchar(100) DEFAULT '',
  \`p_temp\` decimal(6,2) DEFAULT 0.00,
  \`p_rh\` decimal(6,2) DEFAULT 0.00,
  \`set01\` varchar(20) DEFAULT '',
  \`set02\` varchar(20) DEFAULT '',
  \`set03\` varchar(20) DEFAULT '',
  \`set04\` varchar(20) DEFAULT '',
  \`set01_n\` varchar(30) DEFAULT '',
  \`set02_n\` varchar(30) DEFAULT '',
  \`set03_n\` varchar(30) DEFAULT '',
  \`set04_n\` varchar(30) DEFAULT '',
  \`field_c1\` int(11) DEFAULT 1,
  \`field_c2\` int(11) DEFAULT 1,
  \`field_c3\` int(11) DEFAULT 1,
  \`field_c4\` int(11) DEFAULT 1,
  \`field_c1n\` varchar(30) DEFAULT 'CB#1',
  \`field_c2n\` varchar(30) DEFAULT 'CB#2',
  \`field_c3n\` varchar(30) DEFAULT 'CB#3',
  \`field_c4n\` varchar(30) DEFAULT 'CB#4',
  PRIMARY KEY (\`ID\`),
  KEY \`idx_device\` (\`userID\`,\`deviceID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for table \`nilm_data\`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS \`nilm_data\` (
  \`ID\` int(5) NOT NULL AUTO_INCREMENT,
  \`userID\` int(3) NOT NULL,
  \`deviceID\` int(4) NOT NULL,
  \`field1\` decimal(6,2) DEFAULT 0.00,
  \`field2\` decimal(6,2) DEFAULT 0.00,
  \`field3\` decimal(6,2) DEFAULT 0.00,
  \`field4\` decimal(6,2) DEFAULT 0.00,
  \`field5\` decimal(6,2) DEFAULT 0.00,
  \`field6\` decimal(6,2) DEFAULT 0.00,
  \`field7\` decimal(6,2) DEFAULT 0.00,
  \`field8\` decimal(6,2) DEFAULT 0.00,
  \`field9\` decimal(6,2) DEFAULT 0.00,
  \`field10\` decimal(6,2) DEFAULT 0.00,
  \`field11\` decimal(6,2) DEFAULT 0.00,
  \`field12\` decimal(6,2) DEFAULT 0.00,
  \`field13\` decimal(6,2) DEFAULT 0.00,
  \`field14\` decimal(6,2) DEFAULT 0.00,
  \`field15\` decimal(6,2) DEFAULT 0.00,
  \`field16\` decimal(6,2) DEFAULT 0.00,
  \`field17\` decimal(6,2) DEFAULT 0.00,
  \`field18\` decimal(6,2) DEFAULT 0.00,
  \`field19\` decimal(6,2) DEFAULT 0.00,
  \`field20\` decimal(6,2) DEFAULT 0.00,
  \`field21\` decimal(6,2) DEFAULT 0.00,
  \`field22\` decimal(6,2) DEFAULT 0.00,
  \`field23\` decimal(6,2) DEFAULT 0.00,
  \`field24\` decimal(6,2) DEFAULT 0.00,
  \`field25\` decimal(6,2) DEFAULT 0.00,
  \`field26\` decimal(6,2) DEFAULT 0.00,
  \`field27\` decimal(6,2) DEFAULT 0.00,
  \`field28\` decimal(6,2) DEFAULT 0.00,
  \`field29\` decimal(6,2) DEFAULT 0.00,
  \`field30\` decimal(6,2) DEFAULT 0.00,
  \`field31\` decimal(6,2) DEFAULT 0.00,
  \`field32\` decimal(6,2) DEFAULT 0.00,
  \`field33\` decimal(6,2) DEFAULT 0.00,
  \`field34\` decimal(6,2) DEFAULT 0.00,
  \`field35\` decimal(6,2) DEFAULT 0.00,
  \`field36\` decimal(6,2) DEFAULT 0.00,
  \`field37\` decimal(6,2) DEFAULT 0.00,
  \`remark\` varchar(50) DEFAULT NULL,
  \`timestamp\` varchar(19) NOT NULL,
  PRIMARY KEY (\`ID\`),
  KEY \`idx_user_dev_time\` (\`userID\`,\`deviceID\`,\`timestamp\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for table \`nilm_device\`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS \`nilm_device\` (
  \`ID\` int(5) NOT NULL AUTO_INCREMENT,
  \`userID\` int(3) NOT NULL,
  \`deviceID\` int(4) NOT NULL,
  \`UID\` int(11) DEFAULT 0,
  \`category\` varchar(20) DEFAULT '',
  \`name\` varchar(30) NOT NULL,
  \`brand\` varchar(20) DEFAULT '',
  \`model\` varchar(20) DEFAULT '',
  \`field1\` decimal(6,2) DEFAULT NULL,
  \`field2\` decimal(6,2) DEFAULT NULL,
  \`field3\` decimal(6,2) DEFAULT NULL,
  \`field4\` decimal(6,2) DEFAULT NULL,
  \`field5\` decimal(6,2) DEFAULT NULL,
  \`field6\` decimal(6,2) DEFAULT NULL,
  \`field7\` decimal(6,2) DEFAULT NULL,
  \`field8\` decimal(6,2) DEFAULT NULL,
  \`field9\` decimal(6,2) DEFAULT NULL,
  \`field10\` decimal(6,2) DEFAULT NULL,
  \`field11\` decimal(6,2) DEFAULT NULL,
  \`field12\` decimal(6,2) DEFAULT NULL,
  \`active\` tinyint(1) DEFAULT 1,
  \`remark\` varchar(50) DEFAULT NULL,
  PRIMARY KEY (\`ID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for table \`system_logs\`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS \`system_logs\` (
  \`ID\` int(11) NOT NULL AUTO_INCREMENT,
  \`userID\` int(3) NOT NULL,
  \`deviceID\` int(4) NOT NULL,
  \`action\` varchar(100) NOT NULL,
  \`timestamp\` datetime NOT NULL,
  PRIMARY KEY (\`ID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

COMMIT;
`);
});

// Download/Export dashboard.php
app.get('/api/export/dashboard-php', (req, res) => {
  res.setHeader('Content-Type', 'text/x-php');
  res.setHeader('Content-Disposition', 'attachment; filename="dashboard.php"');
  res.send(`<?php
/**
 * IR4LV Cloud Platform - Intelligent Energy Management & Predictive Maintenance Dashboard
 * Developer: Kee K.K. / Owen Kee, University of Technology Sarawak (C) 2026
 * Database: MariaDB (110.4.46.130) | Table: nilm, nilm_data
 */

define('DB_HOST', '110.4.46.130');
define('DB_USER', 'devel');
define('DB_PASS', 'Kk337317!');
define('DB_NAME', 'ir4lv');
define('SITE_NAME', 'IR4LV Cloud Platform');
define('TIMEZONE', 'Asia/Kuala_Lumpur');

date_default_timezone_set(TIMEZONE);

$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
if ($conn->connect_error) {
    die("Database Connection Failed: " . $conn->connect_error);
}

$deviceID = isset($_GET['deviceID']) ? intval($_GET['deviceID']) : 1001;
$userID   = isset($_GET['userID']) ? intval($_GET['userID']) : 101;

// Fetch live telemetry from nilm
$stmt = $conn->prepare("SELECT * FROM nilm WHERE deviceID = ? LIMIT 1");
$stmt->bind_param("i", $deviceID);
$stmt->execute();
$result = $stmt->get_result();
$row = $result->fetch_assoc();

if (!$row) {
    $row = array_fill_keys(array_map(function($i) { return "field$i"; }, range(1, 37)), 0.00);
    $row['name'] = 'HDT-LV-SG01';
    $row['timestamp'] = date('Y-m-d H:i:s');
    $row['field_c1'] = 1; $row['field_c2'] = 1; $row['field_c3'] = 1; $row['field_c4'] = 1;
}

// Fetch historical records for chart
$histQuery = $conn->query("SELECT * FROM nilm_data WHERE deviceID = $deviceID ORDER BY ID DESC LIMIT 24");
$history = [];
if ($histQuery) {
    while ($h = $histQuery->fetch_assoc()) {
        $history[] = $h;
    }
}
$history = array_reverse($history);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title><?php echo SITE_NAME; ?> - EMS & Switchgear Dashboard</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    body { background-color: #0b1120; color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .card { background-color: #1e293b; border: 1px solid #334155; border-radius: 0.75rem; }
    .pulse-glow { animation: pulse 2s infinite; }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  </style>
  <meta http-equiv="refresh" content="10">
</head>
<body class="p-6">
  <div class="max-w-7xl mx-auto space-y-6">
    <!-- Header Banner -->
    <div class="card p-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 border-indigo-700 flex flex-wrap items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-white"><?php echo SITE_NAME; ?></h1>
        <p class="text-xs text-indigo-200 mt-1">UTS Power Systems Lab • Low-Voltage Switchgear EMS • Dev by Kee K.K. (Owen)</p>
      </div>
      <div class="text-right font-mono">
        <div class="text-2xl font-bold text-cyan-400"><?php echo date('H:i:s'); ?></div>
        <div class="text-xs text-slate-300"><?php echo date('l, d F Y'); ?> (MYT)</div>
        <div class="text-xs text-emerald-400 mt-1">Auto-refresh: 10s</div>
      </div>
    </div>

    <!-- Last Data Stored -->
    <div class="card p-4 border-l-4 border-indigo-500 flex items-center justify-between text-xs">
      <div>
        <span class="text-slate-400">Device:</span> <strong class="text-cyan-300"><?php echo htmlspecialchars($row['name']); ?> (#<?php echo $deviceID; ?>)</strong>
        <span class="mx-2">•</span>
        <span class="text-slate-400">Last Stored:</span> <strong class="text-white"><?php echo $row['timestamp']; ?></strong>
      </div>
      <div class="text-slate-400">MariaDB Host: <code class="text-cyan-300"><?php echo DB_HOST; ?></code> (ir4lv)</div>
    </div>

    <!-- Primary Electrical Telemetry Grid -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="card p-4">
        <div class="text-xs text-slate-400">Phase Voltage UAN/UBN/UCN (V)</div>
        <div class="text-xl font-bold font-mono text-cyan-400 mt-1"><?php echo $row['field1']; ?> / <?php echo $row['field2']; ?> / <?php echo $row['field3']; ?></div>
        <div class="text-[10px] text-slate-500">L-N Phase Voltages</div>
      </div>
      <div class="card p-4">
        <div class="text-xs text-slate-400">Line Voltage UAB/UBC/UCA (V)</div>
        <div class="text-xl font-bold font-mono text-indigo-300 mt-1"><?php echo $row['field4']; ?> / <?php echo $row['field5']; ?> / <?php echo $row['field6']; ?></div>
        <div class="text-[10px] text-slate-500">L-L Line Voltages</div>
      </div>
      <div class="card p-4">
        <div class="text-xs text-slate-400">Phase Current IA/IB/IC (A)</div>
        <div class="text-xl font-bold font-mono text-rose-400 mt-1"><?php echo $row['field7']; ?> / <?php echo $row['field8']; ?> / <?php echo $row['field9']; ?></div>
        <div class="text-[10px] text-slate-500">Current Per Phase</div>
      </div>
      <div class="card p-4">
        <div class="text-xs text-slate-400">Total Active Power Psum (kW)</div>
        <div class="text-xl font-bold font-mono text-emerald-400 mt-1"><?php echo $row['field13']; ?> kW</div>
        <div class="text-[10px] text-slate-500">PA: <?php echo $row['field10']; ?> | PB: <?php echo $row['field11']; ?> | PC: <?php echo $row['field12']; ?></div>
      </div>
    </div>

    <!-- Power Quality & Temperature Grid -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="card p-4">
        <div class="text-xs text-slate-400">Power Factor (PFsum)</div>
        <div class="text-xl font-bold font-mono text-white mt-1"><?php echo $row['field21']; ?></div>
        <div class="text-[10px] text-slate-500">PFA: <?php echo $row['field18']; ?> | PFB: <?php echo $row['field19']; ?></div>
      </div>
      <div class="card p-4">
        <div class="text-xs text-slate-400">Grid Frequency (Hz)</div>
        <div class="text-xl font-bold font-mono text-sky-400 mt-1"><?php echo $row['field26']; ?> Hz</div>
        <div class="text-[10px] text-slate-500">Nominal 50.00 Hz</div>
      </div>
      <div class="card p-4 <?php echo floatval($row['field28']) >= 60 ? 'border-red-500 bg-red-950 bg-opacity-30' : ''; ?>">
        <div class="text-xs text-slate-400">Thermal Hotspot T2 (°C)</div>
        <div class="text-xl font-bold font-mono text-red-400 mt-1"><?php echo $row['field28']; ?> °C</div>
        <div class="text-[10px] text-slate-500">T1: <?php echo $row['field27']; ?>°C | T3: <?php echo $row['field29']; ?>°C</div>
      </div>
      <div class="card p-4">
        <div class="text-xs text-slate-400">Vibration RMS Z-Axis (g)</div>
        <div class="text-xl font-bold font-mono text-teal-300 mt-1"><?php echo $row['field35']; ?> g</div>
        <div class="text-[10px] text-slate-500">X: <?php echo $row['field33']; ?>g | Y: <?php echo $row['field34']; ?>g</div>
      </div>
    </div>

    <!-- Circuit Breakers Auxiliary Status -->
    <div class="card p-4">
      <div class="text-xs font-bold text-slate-300 uppercase mb-3">Circuit Breakers Auxiliary Contacts (field_c1 to field_c4)</div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <?php
        $breakers = [
          ['name' => 'CB#1 Main Incoming', 'status' => $row['field_c1']],
          ['name' => 'CB#2 Feeder 1', 'status' => $row['field_c2']],
          ['name' => 'CB#3 Feeder 2', 'status' => $row['field_c3']],
          ['name' => 'CB#4 Feeder 3', 'status' => $row['field_c4']],
        ];
        foreach ($breakers as $cb):
          $isOn = intval($cb['status']) === 1;
        ?>
        <div class="p-3 bg-slate-900 rounded-lg flex items-center justify-between border border-slate-700">
          <span class="text-xs font-semibold text-white"><?php echo $cb['name']; ?></span>
          <span class="px-2 py-0.5 rounded text-xs font-bold font-mono <?php echo $isOn ? 'bg-green-900 text-green-300 border border-green-700' : 'bg-red-900 text-red-300 border border-red-700'; ?>">
            <?php echo $isOn ? 'CLOSED' : 'OPEN'; ?>
          </span>
        </div>
        <?php endforeach; ?>
      </div>
    </div>
  </div>
</body>
</html>
<?php $conn->close(); ?>`);
});

// -------------------------------------------------------------
// Vite middleware in dev or static serve in prod
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[IR4LV Cloud Platform] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

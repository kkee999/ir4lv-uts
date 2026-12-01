import mysql from 'mysql2/promise';

export interface DbConfig {
  host: string;
  user: string;
  password: string;
  database: string;
  port: number;
}

export const DB_CONFIG: DbConfig = {
  host: process.env.DB_HOST || '110.4.46.130',
  user: process.env.DB_USER || 'devel',
  password: process.env.DB_PASS || 'Kk337317!',
  database: process.env.DB_NAME || 'ir4lv',
  port: parseInt(process.env.DB_PORT || '3306', 10),
};

export interface ConnectionStatus {
  connected: boolean;
  host: string;
  database: string;
  user: string;
  latencyMs: number;
  lastChecked: string;
  error?: string;
  tables: string[];
  totalRecords: {
    devices: number;
    nilm: number;
    nilm_data: number;
    nilm_device: number;
    nilm_dataset: number;
    alerts: number;
    alert_history: number;
  };
}

let pool: mysql.Pool | null = null;
let lastStatus: ConnectionStatus = {
  connected: false,
  host: DB_CONFIG.host,
  database: DB_CONFIG.database,
  user: DB_CONFIG.user,
  latencyMs: 0,
  lastChecked: new Date().toISOString(),
  tables: ['nilm', 'nilm_data', 'nilm_device', 'nilm_dataset', 'alerts', 'alert_history', 'system_logs'],
  totalRecords: {
    devices: 4,
    nilm: 4,
    nilm_data: 1514,
    nilm_device: 19,
    nilm_dataset: 0,
    alerts: 13,
    alert_history: 0,
  },
};

export function getPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: DB_CONFIG.host,
      user: DB_CONFIG.user,
      password: DB_CONFIG.password,
      database: DB_CONFIG.database,
      port: DB_CONFIG.port,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      connectTimeout: 5000,
    });
  }
  return pool;
}

// In-memory data store initialized from ir4lv.sql
export const memoryMirror = {
  devices: [
    {
      id: 73,
      user_id: 111,
      device_id: 1111,
      name: 'HDT-LV-SG01',
      apikey: 'utsiot',
      user_pw: 'utsiot',
      voltage_a: 244.300,
      voltage_b: 244.100,
      voltage_c: 243.800,
      line_voltage_ab: 244.300,
      line_voltage_bc: 0.000,
      line_voltage_ca: 244.300,
      current_a: 412.500,
      current_b: 428.000,
      current_c: 408.200,
      active_power_a: 87.800,
      active_power_b: 91.200,
      active_power_c: 86.900,
      active_power_t: 265.900,
      reactive_power_a: 36.800,
      reactive_power_b: 39.500,
      reactive_power_c: 37.100,
      reactive_power_t: 113.400,
      power_factor_a: 0.920,
      power_factor_b: 0.910,
      power_factor_c: 0.920,
      power_factor_t: 0.920,
      apparent_power_a: 95.400,
      apparent_power_b: 99.400,
      apparent_power_c: 94.200,
      apparent_power_t: 289.000,
      frequency: 49.950,
      thermal_t1: 23.90,
      thermal_t2: 24.00,
      thermal_t3: 0.00,
      thermal_amb1: 27.00,
      thermal_amb2: 25.60,
      thermal_amb3: 0.00,
      vibration_rms_x: 0.1700,
      vibration_rms_y: 0.0200,
      vibration_rms_z: 1.0300,
      dht_temp: 28.00,
      dht_humidity: 51.50,
      auto_en: 1,
      sms_info: '',
      sms_en: 0,
      email_info: '',
      email_en: 0,
      credit: 0,
      lng: 0.0,
      lat: 0.0,
      remark: 'Main LV Switchgear Incomer (400V 630A)',
      last_seen: '2026-10-06 15:30:30',
      class: 0,
      class_t: '',
      class_p: '',
      p_temp: 0.00,
      p_rh: 0.00,
      field_c1: 1,
      field_c2: 1,
      field_c3: 1,
      field_c4: 1,
      field_c1n: 'CB#1',
      field_c2n: 'CB#2',
      field_c3n: 'CB#3',
      field_c4n: 'CB#4',
    },
    {
      id: 74,
      user_id: 222,
      device_id: 2222,
      name: 'HDT-LV-SG02',
      apikey: 'utsiot',
      user_pw: 'utsiot',
      voltage_a: 243.800,
      voltage_b: 243.900,
      voltage_c: 243.700,
      line_voltage_ab: 243.800,
      line_voltage_bc: 0.000,
      line_voltage_ca: 243.800,
      current_a: 210.000,
      current_b: 215.000,
      current_c: 208.000,
      active_power_a: 48.200,
      active_power_b: 49.500,
      active_power_c: 47.900,
      active_power_t: 145.600,
      reactive_power_a: 20.100,
      reactive_power_b: 20.800,
      reactive_power_c: 19.900,
      reactive_power_t: 60.800,
      power_factor_a: 0.920,
      power_factor_b: 0.920,
      power_factor_c: 0.920,
      power_factor_t: 0.920,
      apparent_power_a: 52.400,
      apparent_power_b: 53.800,
      apparent_power_c: 52.100,
      apparent_power_t: 158.300,
      frequency: 50.020,
      thermal_t1: 23.10,
      thermal_t2: 23.40,
      thermal_t3: 0.00,
      thermal_amb1: 25.10,
      thermal_amb2: 0.00,
      thermal_amb3: 0.00,
      vibration_rms_x: 0.1200,
      vibration_rms_y: 0.0100,
      vibration_rms_z: 1.0100,
      dht_temp: 26.50,
      dht_humidity: 53.00,
      auto_en: 1,
      remark: 'Feeder Sub-Panel #2',
      last_seen: '2026-10-06 13:48:41',
      field_c1: 1,
      field_c2: 1,
      field_c3: 0,
      field_c4: 0,
      field_c1n: 'CB#1',
      field_c2n: 'CB#2',
      field_c3n: 'CB#3',
      field_c4n: 'CB#4',
    },
    {
      id: 75,
      user_id: 333,
      device_id: 3333,
      name: 'HDT-LV-SG03',
      apikey: 'utsiot',
      user_pw: 'utsiot',
      voltage_a: 244.500,
      voltage_b: 244.300,
      voltage_c: 244.200,
      line_voltage_ab: 244.500,
      line_voltage_bc: 0.000,
      line_voltage_ca: 244.500,
      current_a: 150.000,
      current_b: 155.000,
      current_c: 148.000,
      active_power_a: 34.500,
      active_power_b: 35.600,
      active_power_c: 34.000,
      active_power_t: 104.100,
      reactive_power_a: 14.500,
      reactive_power_b: 15.000,
      reactive_power_c: 14.200,
      reactive_power_t: 43.700,
      power_factor_a: 0.920,
      power_factor_b: 0.920,
      power_factor_c: 0.920,
      power_factor_t: 0.920,
      apparent_power_a: 37.500,
      apparent_power_b: 38.700,
      apparent_power_c: 37.000,
      apparent_power_t: 113.200,
      frequency: 50.000,
      thermal_t1: 22.50,
      thermal_t2: 22.80,
      thermal_t3: 0.00,
      thermal_amb1: 24.80,
      thermal_amb2: 0.00,
      thermal_amb3: 0.00,
      vibration_rms_x: 0.0800,
      vibration_rms_y: 0.0100,
      vibration_rms_z: 1.0000,
      dht_temp: 25.80,
      dht_humidity: 55.20,
      auto_en: 1,
      remark: 'Standby Generator Coupler',
      last_seen: '2026-10-05 00:00:00',
      field_c1: 1,
      field_c2: 0,
      field_c3: 0,
      field_c4: 0,
      field_c1n: 'CB#1',
      field_c2n: 'CB#2',
      field_c3n: 'CB#3',
      field_c4n: 'CB#4',
    },
    {
      id: 76,
      user_id: 101,
      device_id: 1001,
      name: 'RadOpt',
      apikey: 'utsiot',
      user_pw: 'utsiot',
      voltage_a: 240.000,
      voltage_b: 240.000,
      voltage_c: 240.000,
      line_voltage_ab: 240.000,
      line_voltage_bc: 0.000,
      line_voltage_ca: 240.000,
      current_a: 10.000,
      current_b: 10.000,
      current_c: 10.000,
      active_power_a: 2.200,
      active_power_b: 2.200,
      active_power_c: 2.200,
      active_power_t: 6.600,
      reactive_power_a: 0.800,
      reactive_power_b: 0.800,
      reactive_power_c: 0.800,
      reactive_power_t: 2.400,
      power_factor_a: 0.940,
      power_factor_b: 0.940,
      power_factor_c: 0.940,
      power_factor_t: 0.940,
      apparent_power_a: 2.400,
      apparent_power_b: 2.400,
      apparent_power_c: 2.400,
      apparent_power_t: 7.200,
      frequency: 50.000,
      thermal_t1: 21.50,
      thermal_t2: 21.50,
      thermal_t3: 0.00,
      thermal_amb1: 23.50,
      thermal_amb2: 0.00,
      thermal_amb3: 0.00,
      vibration_rms_x: 0.0200,
      vibration_rms_y: 0.0100,
      vibration_rms_z: 1.0000,
      dht_temp: 24.20,
      dht_humidity: 50.00,
      auto_en: 1,
      remark: 'Laboratory Test Rig (UTS)',
      last_seen: '2026-10-06 13:48:06',
      field_c1: 1,
      field_c2: 1,
      field_c3: 1,
      field_c4: 1,
      field_c1n: 'CB#1',
      field_c2n: 'CB#2',
      field_c3n: 'CB#3',
      field_c4n: 'CB#4',
    },
  ] as any[],

  device_fields: [
    { id: 1, column_name: 'voltage_a', display_name: 'Phase Voltage A', unit: 'V', category: 'power', display_order: 1 },
    { id: 2, column_name: 'voltage_b', display_name: 'Phase Voltage B', unit: 'V', category: 'power', display_order: 2 },
    { id: 3, column_name: 'voltage_c', display_name: 'Phase Voltage C', unit: 'V', category: 'power', display_order: 3 },
    { id: 4, column_name: 'line_voltage_ab', display_name: 'Line Voltage AB', unit: 'V', category: 'power', display_order: 4 },
    { id: 5, column_name: 'line_voltage_bc', display_name: 'Line Voltage BC', unit: 'V', category: 'power', display_order: 5 },
    { id: 6, column_name: 'line_voltage_ca', display_name: 'Line Voltage CA', unit: 'V', category: 'power', display_order: 6 },
    { id: 7, column_name: 'current_a', display_name: 'Phase Current A', unit: 'A', category: 'power', display_order: 7 },
    { id: 8, column_name: 'current_b', display_name: 'Phase Current B', unit: 'A', category: 'power', display_order: 8 },
    { id: 9, column_name: 'current_c', display_name: 'Phase Current C', unit: 'A', category: 'power', display_order: 9 },
    { id: 10, column_name: 'active_power_a', display_name: 'Active Power A', unit: 'kW', category: 'power', display_order: 10 },
    { id: 11, column_name: 'active_power_b', display_name: 'Active Power B', unit: 'kW', category: 'power', display_order: 11 },
    { id: 12, column_name: 'active_power_c', display_name: 'Active Power C', unit: 'kW', category: 'power', display_order: 12 },
    { id: 13, column_name: 'active_power_t', display_name: 'Total Active Power', unit: 'kW', category: 'power', display_order: 13 },
    { id: 14, column_name: 'reactive_power_a', display_name: 'Reactive Power A', unit: 'kVAR', category: 'power', display_order: 14 },
    { id: 15, column_name: 'reactive_power_b', display_name: 'Reactive Power B', unit: 'kVAR', category: 'power', display_order: 15 },
    { id: 16, column_name: 'reactive_power_c', display_name: 'Reactive Power C', unit: 'kVAR', category: 'power', display_order: 16 },
    { id: 17, column_name: 'reactive_power_t', display_name: 'Total Reactive Power', unit: 'kVAR', category: 'power', display_order: 17 },
    { id: 18, column_name: 'power_factor_a', display_name: 'Power Factor A', unit: '', category: 'power', display_order: 18 },
    { id: 19, column_name: 'power_factor_b', display_name: 'Power Factor B', unit: '', category: 'power', display_order: 19 },
    { id: 20, column_name: 'power_factor_c', display_name: 'Power Factor C', unit: '', category: 'power', display_order: 20 },
    { id: 21, column_name: 'power_factor_t', display_name: 'Total Power Factor', unit: '', category: 'power', display_order: 21 },
    { id: 22, column_name: 'apparent_power_a', display_name: 'Apparent Power A', unit: 'kVA', category: 'power', display_order: 22 },
    { id: 23, column_name: 'apparent_power_b', display_name: 'Apparent Power B', unit: 'kVA', category: 'power', display_order: 23 },
    { id: 24, column_name: 'apparent_power_c', display_name: 'Apparent Power C', unit: 'kVA', category: 'power', display_order: 24 },
    { id: 25, column_name: 'apparent_power_t', display_name: 'Total Apparent Power', unit: 'kVA', category: 'power', display_order: 25 },
    { id: 26, column_name: 'frequency', display_name: 'Frequency', unit: 'Hz', category: 'power', display_order: 26 },
    { id: 27, column_name: 'thermal_t1', display_name: 'Thermal Object T1', unit: 'degC', category: 'thermal', display_order: 27 },
    { id: 28, column_name: 'thermal_t2', display_name: 'Thermal Object T2', unit: 'degC', category: 'thermal', display_order: 28 },
    { id: 29, column_name: 'thermal_t3', display_name: 'Thermal Object T3', unit: 'degC', category: 'thermal', display_order: 29 },
    { id: 30, column_name: 'thermal_amb1', display_name: 'Thermal Ambient 1', unit: 'degC', category: 'thermal', display_order: 30 },
    { id: 31, column_name: 'thermal_amb2', display_name: 'Thermal Ambient 2', unit: 'degC', category: 'thermal', display_order: 31 },
    { id: 32, column_name: 'thermal_amb3', display_name: 'Thermal Ambient 3', unit: 'degC', category: 'thermal', display_order: 32 },
    { id: 33, column_name: 'vibration_rms_x', display_name: 'Vibration RMS X', unit: 'g', category: 'vibration', display_order: 33 },
    { id: 34, column_name: 'vibration_rms_y', display_name: 'Vibration RMS Y', unit: 'g', category: 'vibration', display_order: 34 },
    { id: 35, column_name: 'vibration_rms_z', display_name: 'Vibration RMS Z', unit: 'g', category: 'vibration', display_order: 35 },
    { id: 36, column_name: 'dht_temp', display_name: 'Ambient Temperature', unit: 'degC', category: 'environment', display_order: 36 },
    { id: 37, column_name: 'dht_humidity', display_name: 'Ambient Humidity', unit: '%', category: 'environment', display_order: 37 }
  ] as any[],

  alerts: [
    { id: 1, alert_type: 'Over Voltage A', parameter: 'voltage_a', condition_type: '>', threshold_value: 250, severity: 'critical', message_template: 'Phase Voltage A exceeded 250V (Current: {value}V)', is_active: 1 },
    { id: 2, alert_type: 'Under Voltage A', parameter: 'voltage_a', condition_type: '<', threshold_value: 210, severity: 'warning', message_template: 'Phase Voltage A dropped below 210V (Current: {value}V)', is_active: 1 },
    { id: 3, alert_type: 'Over Voltage B', parameter: 'voltage_b', condition_type: '>', threshold_value: 250, severity: 'critical', message_template: 'Phase Voltage B exceeded 250V (Current: {value}V)', is_active: 1 },
    { id: 4, alert_type: 'Under Voltage B', parameter: 'voltage_b', condition_type: '<', threshold_value: 210, severity: 'warning', message_template: 'Phase Voltage B dropped below 210V (Current: {value}V)', is_active: 1 },
    { id: 5, alert_type: 'Over Voltage C', parameter: 'voltage_c', condition_type: '>', threshold_value: 250, severity: 'critical', message_template: 'Phase Voltage C exceeded 250V (Current: {value}V)', is_active: 1 },
    { id: 6, alert_type: 'Under Voltage C', parameter: 'voltage_c', condition_type: '<', threshold_value: 210, severity: 'warning', message_template: 'Phase Voltage C dropped below 210V (Current: {value}V)', is_active: 1 },
    { id: 7, alert_type: 'High Current A', parameter: 'current_a', condition_type: '>', threshold_value: 45, severity: 'critical', message_template: 'Phase Current A exceeded 45A (Current: {value}A)', is_active: 1 },
    { id: 8, alert_type: 'High Current B', parameter: 'current_b', condition_type: '>', threshold_value: 45, severity: 'critical', message_template: 'Phase Current B exceeded 45A (Current: {value}A)', is_active: 1 },
    { id: 9, alert_type: 'High Current C', parameter: 'current_c', condition_type: '>', threshold_value: 45, severity: 'critical', message_template: 'Phase Current C exceeded 45A (Current: {value}A)', is_active: 1 },
    { id: 10, alert_type: 'High Power', parameter: 'active_power_t', condition_type: '>', threshold_value: 80, severity: 'warning', message_template: 'Total Active Power exceeded 80kW (Current: {value}kW)', is_active: 1 },
    { id: 11, alert_type: 'Low Power Factor', parameter: 'power_factor_t', condition_type: '<', threshold_value: 0.85, severity: 'warning', message_template: 'Power Factor dropped below 0.85 (Current: {value})', is_active: 1 },
    { id: 12, alert_type: 'Frequency High', parameter: 'frequency', condition_type: '>', threshold_value: 50.5, severity: 'critical', message_template: 'Frequency exceeded 50.5Hz (Current: {value}Hz)', is_active: 1 },
    { id: 13, alert_type: 'Frequency Low', parameter: 'frequency', condition_type: '<', threshold_value: 49.5, severity: 'critical', message_template: 'Frequency dropped below 49.5Hz (Current: {value}Hz)', is_active: 1 },
  ] as any[],

  device_readings: [] as any[],
  alert_history: [] as any[],
};

// Populate initial device_readings history based on real dump readings
const baseTime = new Date('2026-10-06T15:30:30').getTime();
for (let i = 48; i >= 0; i--) {
  const t = new Date(baseTime - i * 15 * 60 * 1000);
  const nowIso = t.toISOString().replace('T', ' ').substring(0, 19);
  const voltA = 244.0 + Math.sin(i * 0.2) * 1.5;
  const voltB = 243.8 + Math.cos(i * 0.2) * 1.2;
  const voltC = 244.1 + Math.sin(i * 0.15) * 1.3;
  const currB = 415 + (i > 30 ? 15 : 0) + Math.sin(i * 0.3) * 10;
  const pTot = (voltA * 410 + voltB * currB + voltC * 405) * 0.92 / 1000;
  
  memoryMirror.device_readings.push({
    id: 1000 + (48 - i),
    user_id: 111,
    device_id: 1111,
    recorded_at: nowIso,
    voltage_a: parseFloat(voltA.toFixed(3)),
    voltage_b: parseFloat(voltB.toFixed(3)),
    voltage_c: parseFloat(voltC.toFixed(3)),
    line_voltage_ab: parseFloat(voltA.toFixed(3)),
    line_voltage_bc: 0.000,
    line_voltage_ca: parseFloat(voltA.toFixed(3)),
    current_a: 412.500,
    current_b: parseFloat(currB.toFixed(3)),
    current_c: 408.200,
    active_power_a: parseFloat((voltA * 412.5 * 0.92 / 1000).toFixed(3)),
    active_power_b: parseFloat((voltB * currB * 0.91 / 1000).toFixed(3)),
    active_power_c: parseFloat((voltC * 408.2 * 0.92 / 1000).toFixed(3)),
    active_power_t: parseFloat(pTot.toFixed(3)),
    reactive_power_a: 36.800,
    reactive_power_b: 39.500,
    reactive_power_c: 37.100,
    reactive_power_t: 113.400,
    power_factor_a: 0.920,
    power_factor_b: 0.910,
    power_factor_c: 0.920,
    power_factor_t: 0.920,
    apparent_power_a: 95.400,
    apparent_power_b: 99.400,
    apparent_power_c: 94.200,
    apparent_power_t: 289.000,
    frequency: parseFloat((49.95 + Math.sin(i * 0.5) * 0.08).toFixed(3)),
    thermal_t1: parseFloat((23.0 + (i > 35 ? 12 : 1) + Math.random() * 0.4).toFixed(2)),
    thermal_t2: parseFloat((24.0 + (i > 25 ? (i - 25) * 1.8 : 0)).toFixed(2)),
    thermal_t3: 0.00,
    thermal_amb1: 27.00,
    thermal_amb2: 25.60,
    thermal_amb3: 0.00,
    vibration_rms_x: 0.1700,
    vibration_rms_y: 0.0200,
    vibration_rms_z: 1.0300,
    dht_temp: 28.00,
    dht_humidity: 51.50,
    remark: 'Historical Telemetry'
  });
}

// Check DB health and update stats
export async function checkDbConnection(): Promise<ConnectionStatus> {
  const start = Date.now();
  try {
    const p = getPool();
    await Promise.race([
      p.query('SELECT 1 as alive'),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Connection timeout (5000ms)')), 5000))
    ]);

    const latency = Date.now() - start;
    const [tablesResult]: any = await p.query('SHOW TABLES');
    const tableNames = tablesResult.map((t: any) => Object.values(t)[0]);

    let nilmCount = 4;
    let nilmDataCount = 1514;
    let nilmDeviceCount = 19;
    let nilmDatasetCount = 0;
    let alertCount = memoryMirror.alerts.length;
    let histCount = 0;

    try {
      if (tableNames.includes('nilm')) {
        const [c]: any = await p.query('SELECT COUNT(*) as cnt FROM nilm');
        nilmCount = c[0]?.cnt || nilmCount;
      }
      if (tableNames.includes('nilm_data')) {
        const [c]: any = await p.query('SELECT COUNT(*) as cnt FROM nilm_data');
        nilmDataCount = c[0]?.cnt || nilmDataCount;
      }
      if (tableNames.includes('nilm_device')) {
        const [c]: any = await p.query('SELECT COUNT(*) as cnt FROM nilm_device');
        nilmDeviceCount = c[0]?.cnt || nilmDeviceCount;
      }
      if (tableNames.includes('nilm_dataset')) {
        const [c]: any = await p.query('SELECT COUNT(*) as cnt FROM nilm_dataset');
        nilmDatasetCount = c[0]?.cnt || nilmDatasetCount;
      }
      if (tableNames.includes('alerts')) {
        const [c]: any = await p.query('SELECT COUNT(*) as cnt FROM alerts');
        alertCount = c[0]?.cnt || alertCount;
      }
      if (tableNames.includes('alert_history')) {
        const [c]: any = await p.query('SELECT COUNT(*) as cnt FROM alert_history');
        histCount = c[0]?.cnt || 0;
      }
    } catch {}

    lastStatus = {
      connected: true,
      host: DB_CONFIG.host,
      database: DB_CONFIG.database,
      user: DB_CONFIG.user,
      latencyMs: latency,
      lastChecked: new Date().toISOString(),
      tables: tableNames,
      totalRecords: {
        devices: nilmCount,
        nilm: nilmCount,
        nilm_data: nilmDataCount,
        nilm_device: nilmDeviceCount,
        nilm_dataset: nilmDatasetCount,
        alerts: alertCount,
        alert_history: histCount,
      },
    };
    return lastStatus;
  } catch (err: any) {
    lastStatus = {
      ...lastStatus,
      connected: false,
      latencyMs: Date.now() - start,
      lastChecked: new Date().toISOString(),
      error: err.message || 'Unable to connect to MariaDB server',
      tables: ['nilm', 'nilm_data', 'nilm_device', 'nilm_dataset', 'alerts', 'alert_history', 'system_logs'],
    };
    return lastStatus;
  }
}

export function getLastDbStatus(): ConnectionStatus {
  return lastStatus;
}

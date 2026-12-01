export interface DeviceRecord {
  id: number;
  user_id: number;
  device_id: number;
  name: string;
  apikey: string;
  user_pw: string;
  
  // Voltages (Phase & Line)
  voltage_a: number;
  voltage_b: number;
  voltage_c: number;
  line_voltage_ab: number;
  line_voltage_bc: number;
  line_voltage_ca: number;

  // Currents
  current_a: number;
  current_b: number;
  current_c: number;

  // Powers
  active_power_a: number;
  active_power_b: number;
  active_power_c: number;
  active_power_t: number;

  reactive_power_a: number;
  reactive_power_b: number;
  reactive_power_c: number;
  reactive_power_t: number;

  power_factor_a: number;
  power_factor_b: number;
  power_factor_c: number;
  power_factor_t: number;

  apparent_power_a: number;
  apparent_power_b: number;
  apparent_power_c: number;
  apparent_power_t: number;

  frequency: number;

  // Thermal sensors (GY-906 / MLX90614)
  thermal_t1: number;
  thermal_t2: number;
  thermal_t3: number;
  thermal_amb1: number;
  thermal_amb2: number;
  thermal_amb3: number;

  // Vibration RMS (MPU6050 in g)
  vibration_rms_x: number;
  vibration_rms_y: number;
  vibration_rms_z: number;

  // Environmental (DHT22)
  dht_temp: number;
  dht_humidity: number;

  // Control & Status
  auto_en: number;
  sms_info?: string;
  sms_en?: number;
  email_info?: string;
  email_en?: number;
  credit?: number;
  lng?: number;
  lat?: number;
  remark?: string;
  last_seen?: string;

  class?: number;
  class_t?: string;
  class_p?: string;
  p_temp?: number;
  p_rh?: number;

  // Circuit Breakers
  field_c1?: number;
  field_c2?: number;
  field_c3?: number;
  field_c4?: number;
  field_c1n?: string;
  field_c2n?: string;
  field_c3n?: string;
  field_c4n?: string;
}

export interface DeviceFieldMeta {
  id: number;
  column_name: string;
  display_name: string;
  unit: string;
  category: 'power' | 'thermal' | 'vibration' | 'environment';
  display_order: number;
}

export interface DeviceReadingRecord {
  id: number;
  user_id: number;
  device_id: number;
  recorded_at: string;
  voltage_a: number;
  voltage_b: number;
  voltage_c: number;
  line_voltage_ab: number;
  line_voltage_bc: number;
  line_voltage_ca: number;
  current_a: number;
  current_b: number;
  current_c: number;
  active_power_a: number;
  active_power_b: number;
  active_power_c: number;
  active_power_t: number;
  reactive_power_a: number;
  reactive_power_b: number;
  reactive_power_c: number;
  reactive_power_t: number;
  power_factor_a: number;
  power_factor_b: number;
  power_factor_c: number;
  power_factor_t: number;
  apparent_power_a: number;
  apparent_power_b: number;
  apparent_power_c: number;
  apparent_power_t: number;
  frequency: number;
  thermal_t1: number;
  thermal_t2: number;
  thermal_t3: number;
  thermal_amb1: number;
  thermal_amb2: number;
  thermal_amb3: number;
  vibration_rms_x: number;
  vibration_rms_y: number;
  vibration_rms_z: number;
  dht_temp: number;
  dht_humidity: number;
  remark?: string;
}

export interface AlertItem {
  id: number;
  userID: string;
  deviceID: string;
  alert_type: string;
  parameter: string;
  condition_type: string;
  threshold_value: number;
  severity: 'info' | 'warning' | 'critical';
  message_template: string;
  is_active: number;
  created_at: string;
}

export interface ElectricalPowerData {
  uan: number;
  ubn: number;
  ucn: number;
  uab: number;
  ubc: number;
  uca: number;
  ia: number;
  ib: number;
  ic: number;
  pa: number;
  pb: number;
  pc: number;
  psum: number;
  qa: number;
  qb: number;
  qc: number;
  qsum: number;
  pfa: number;
  pfb: number;
  pfc: number;
  pfsum: number;
  sa: number;
  sb: number;
  sc: number;
  ssum: number;
  frequency: number;
}

export interface SwitchgearState extends ElectricalPowerData {
  id: number;
  deviceId: number;
  userId: number;
  name: string;
  nominalVoltage: number;
  ratedCurrent: number;
  status: 'NORMAL' | 'WARNING' | 'CRITICAL';
  healthIndex: number;

  // New ir4lv devices & nilm schema compatibility
  deviceRecord?: DeviceRecord;
  voltage_a: number;
  voltage_b: number;
  voltage_c: number;
  line_voltage_ab: number;
  line_voltage_bc: number;
  line_voltage_ca: number;
  current_a: number;
  current_b: number;
  current_c: number;
  active_power_a: number;
  active_power_b: number;
  active_power_c: number;
  active_power_t: number;
  reactive_power_a: number;
  reactive_power_b: number;
  reactive_power_c: number;
  reactive_power_t: number;
  power_factor_a: number;
  power_factor_b: number;
  power_factor_c: number;
  power_factor_t: number;
  apparent_power_a: number;
  apparent_power_b: number;
  apparent_power_c: number;
  apparent_power_t: number;

  // Thermal Sensor Telemetry
  tempBusbarA: number;
  tempBusbarB: number;
  tempBusbarC: number;
  tempTerminalA: number;
  tempTerminalB: number;
  tempTerminalC: number;
  tempFeeder12: number;
  tempFeeder34: number;
  tempAmbient: number;
  humidity: number;

  // Specific Sensors from new Schema
  thermal_t1: number;
  thermal_t2: number;
  thermal_t3: number;
  thermal_amb1: number;
  thermal_amb2: number;
  thermal_amb3: number;
  vibration_rms_x: number;
  vibration_rms_y: number;
  vibration_rms_z: number;
  dht_temp: number;
  dht_humidity: number;

  // Mechanical & Vibration Sensors
  vibPanelRms: number;
  vibCbMechRms: number;
  vibTrunkingRms: number;
  vibPeakAcc: number;
  vibCrestFactor: number;

  // Circuit Breakers
  cbStatus: {
    cb1: boolean;
    cb2: boolean;
    cb3: boolean;
    cb4: boolean;
  };

  // Physical State & Degradation Parameters
  phaseBTorqueNm: number;
  contactResistanceMicroOhm: number;
  powerLossWatts: number;

  // HDT Hybrid Modeling Outputs
  physicsPredictedTempB: number;
  physicsResidual: number;
  lstmPredictedTempB: number;
  lstmResidual: number;
  isolationForestScore: number;

  // Bayesian Model Averaging (BMA) Weights
  bmaWeightPhysics: number;
  bmaWeightML: number;
  isTransientOperating: boolean;

  // Prognostics & Remaining Useful Life (RUL)
  rulHours: number;
  rulDays: number;
  rulPercentile5: number;
  rulPercentile50: number;
  rulPercentile95: number;
  weibullFailureProb: number;
  meanTimeToFailureHours: number;

  // Root Cause & Diagnostics
  faultMode: 'NORMAL' | 'LOOSE_CONNECTION' | 'INSULATION_DEGRADATION' | 'CONTACT_EROSION' | 'OVERLOAD' | 'PHASE_IMBALANCE';
  faultConfidence: number;
  prescriptiveAction: string;
  urgency: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'IMMEDIATE';
  estimatedCostAvoidance: number;
  preventedDowntimeHours: number;

  sensorMode: 'FULL_ARRAY' | 'MINIMAL_VIABLE';
  detectionAccuracy: number;
  timestamp: string;
  lastSeen: string;
}

export interface HistoricalRecord {
  id: number;
  timestamp: string;
  healthIndex: number;
  tempBusbarB: number;
  tempBusbarA: number;
  currentB: number;
  vibCbMechRms: number;
  rulHours: number;
  bmaWeightPhysics: number;
  bmaWeightML: number;
  psum: number;
  frequency: number;
  voltageA: number;
  voltageB: number;
  voltageC: number;
}

export interface PrognosticForecastPoint {
  timeHorizon: string;
  hoursFromNow: number;
  predictedTempB: number;
  upperConfidenceBound95: number;
  lowerConfidenceBound5: number;
  failureThresholdTemp: number;
  projectedHealthIndex: number;
  failureProbability: number;
}

export interface ShapContribution {
  feature: string;
  contributionPercent: number;
  direction: 'increase_risk' | 'decrease_risk';
  description: string;
}

export interface DbStatus {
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
    nilm?: number;
    nilm_data?: number;
    nilm_device?: number;
    nilm_dataset?: number;
    device_readings: number;
    device_fields: number;
    alerts: number;
    alert_history: number;
  };
}

export interface PlatformStatus {
  siteName: string;
  platform: string;
  region: string;
  timezone: string;
  currentTime: string;
  database: DbStatus;
  activeDevice: {
    id: number;
    deviceId: number;
    userId: number;
    name: string;
    status: string;
    healthIndex: number;
    rulHours: number;
    sensorMode: string;
  };
  availableDevices: Array<{
    id: number;
    deviceId: number;
    userId: number;
    name: string;
    lastSeen: string;
  }>;
}

export const PARAMETER_FIELD_MAPPING: Record<string, { field: string; name: string; unit: string; group: string; desc: string }> = {
  voltage_a: { field: 'voltage_a', name: 'UAN(V)', unit: 'V', group: 'Phase Voltage', desc: 'Phase Voltage A' },
  voltage_b: { field: 'voltage_b', name: 'UBN(V)', unit: 'V', group: 'Phase Voltage', desc: 'Phase Voltage B' },
  voltage_c: { field: 'voltage_c', name: 'UCN(V)', unit: 'V', group: 'Phase Voltage', desc: 'Phase Voltage C' },
  line_voltage_ab: { field: 'line_voltage_ab', name: 'UAB(V)', unit: 'V', group: 'Line Voltage', desc: 'Line Voltage AB' },
  line_voltage_bc: { field: 'line_voltage_bc', name: 'UBC(V)', unit: 'V', group: 'Line Voltage', desc: 'Line Voltage BC' },
  line_voltage_ca: { field: 'line_voltage_ca', name: 'UCA(V)', unit: 'V', group: 'Line Voltage', desc: 'Line Voltage CA' },
  current_a: { field: 'current_a', name: 'IA(A)', unit: 'A', group: 'Phase Current', desc: 'Phase Current A' },
  current_b: { field: 'current_b', name: 'IB(A)', unit: 'A', group: 'Phase Current', desc: 'Phase Current B' },
  current_c: { field: 'current_c', name: 'IC(A)', unit: 'A', group: 'Phase Current', desc: 'Phase Current C' },
  active_power_a: { field: 'active_power_a', name: 'PA(kW)', unit: 'kW', group: 'Active Power', desc: 'Active Power A' },
  active_power_b: { field: 'active_power_b', name: 'PB(kW)', unit: 'kW', group: 'Active Power', desc: 'Active Power B' },
  active_power_c: { field: 'active_power_c', name: 'PC(kW)', unit: 'kW', group: 'Active Power', desc: 'Active Power C' },
  active_power_t: { field: 'active_power_t', name: 'Psum(kW)', unit: 'kW', group: 'Active Power', desc: 'Total Active Power' },
  reactive_power_a: { field: 'reactive_power_a', name: 'QA(kVAR)', unit: 'kVAR', group: 'Reactive Power', desc: 'Reactive Power A' },
  reactive_power_b: { field: 'reactive_power_b', name: 'QB(kVAR)', unit: 'kVAR', group: 'Reactive Power', desc: 'Reactive Power B' },
  reactive_power_c: { field: 'reactive_power_c', name: 'QC(kVAR)', unit: 'kVAR', group: 'Reactive Power', desc: 'Reactive Power C' },
  reactive_power_t: { field: 'reactive_power_t', name: 'Qsum(kVAR)', unit: 'kVAR', group: 'Reactive Power', desc: 'Total Reactive Power' },
  power_factor_a: { field: 'power_factor_a', name: 'PFA', unit: '', group: 'Power Factor', desc: 'Power Factor A' },
  power_factor_b: { field: 'power_factor_b', name: 'PFB', unit: '', group: 'Power Factor', desc: 'Power Factor B' },
  power_factor_c: { field: 'power_factor_c', name: 'PFC', unit: '', group: 'Power Factor', desc: 'Power Factor C' },
  power_factor_t: { field: 'power_factor_t', name: 'PFsum', unit: '', group: 'Power Factor', desc: 'Total Power Factor' },
  apparent_power_a: { field: 'apparent_power_a', name: 'SA(kVA)', unit: 'kVA', group: 'Apparent Power', desc: 'Apparent Power A' },
  apparent_power_b: { field: 'apparent_power_b', name: 'SB(kVA)', unit: 'kVA', group: 'Apparent Power', desc: 'Apparent Power B' },
  apparent_power_c: { field: 'apparent_power_c', name: 'SC(kVA)', unit: 'kVA', group: 'Apparent Power', desc: 'Apparent Power C' },
  apparent_power_t: { field: 'apparent_power_t', name: 'Ssum(kVA)', unit: 'kVA', group: 'Apparent Power', desc: 'Total Apparent Power' },
  frequency: { field: 'frequency', name: 'F(Hz)', unit: 'Hz', group: 'Frequency', desc: 'Grid Frequency' },
  thermal_t1: { field: 'thermal_t1', name: 'T1(°C)', unit: '°C', group: 'Thermal GY-906', desc: 'Thermal Object T1' },
  thermal_t2: { field: 'thermal_t2', name: 'T2(°C)', unit: '°C', group: 'Thermal GY-906', desc: 'Thermal Object T2' },
  thermal_t3: { field: 'thermal_t3', name: 'T3(°C)', unit: '°C', group: 'Thermal GY-906', desc: 'Thermal Object T3' },
  thermal_amb1: { field: 'thermal_amb1', name: 'Amb1(°C)', unit: '°C', group: 'Thermal Ambient', desc: 'Thermal Ambient 1' },
  thermal_amb2: { field: 'thermal_amb2', name: 'Amb2(°C)', unit: '°C', group: 'Thermal Ambient', desc: 'Thermal Ambient 2' },
  thermal_amb3: { field: 'thermal_amb3', name: 'Amb3(°C)', unit: '°C', group: 'Thermal Ambient', desc: 'Thermal Ambient 3' },
  vibration_rms_x: { field: 'vibration_rms_x', name: 'Vib_X(g)', unit: 'g', group: 'Vibration MPU6050', desc: 'Vibration RMS X' },
  vibration_rms_y: { field: 'vibration_rms_y', name: 'Vib_Y(g)', unit: 'g', group: 'Vibration MPU6050', desc: 'Vibration RMS Y' },
  vibration_rms_z: { field: 'vibration_rms_z', name: 'Vib_Z(g)', unit: 'g', group: 'Vibration MPU6050', desc: 'Vibration RMS Z' },
  dht_temp: { field: 'dht_temp', name: 'DHT_T(°C)', unit: '°C', group: 'Environment DHT22', desc: 'Ambient Temperature' },
  dht_humidity: { field: 'dht_humidity', name: 'DHT_RH(%)', unit: '%', group: 'Environment DHT22', desc: 'Ambient Humidity' },
};

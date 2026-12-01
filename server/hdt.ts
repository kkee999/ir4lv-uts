/**
 * Hybrid Digital Twin (HDT) Engine for Low-Voltage Switchgear (400V, 630A)
 * Integrated with new ir4lv schema:
 * - Table `devices`: voltage_a..c, current_a..c, active_power_a..t, thermal_t1..t3, vibration_rms_x..z, dht_temp, dht_humidity
 * - Table `device_readings`: 24-hour time-series records
 * - Table `device_fields`: field metadata
 * - Table `alerts`: live alert thresholds
 */

import { memoryMirror } from './db.ts';

export interface SwitchgearState {
  id: number;
  deviceId: number;
  userId: number;
  name: string;
  nominalVoltage: number;
  ratedCurrent: number;
  status: 'NORMAL' | 'WARNING' | 'CRITICAL';
  healthIndex: number;

  // Voltages
  voltage_a: number;
  voltage_b: number;
  voltage_c: number;
  line_voltage_ab: number;
  line_voltage_bc: number;
  line_voltage_ca: number;
  uan: number;
  ubn: number;
  ucn: number;
  uab: number;
  ubc: number;
  uca: number;

  // Currents
  current_a: number;
  current_b: number;
  current_c: number;
  ia: number;
  ib: number;
  ic: number;

  // Powers
  active_power_a: number;
  active_power_b: number;
  active_power_c: number;
  active_power_t: number;
  pa: number;
  pb: number;
  pc: number;
  psum: number;

  reactive_power_a: number;
  reactive_power_b: number;
  reactive_power_c: number;
  reactive_power_t: number;
  qa: number;
  qb: number;
  qc: number;
  qsum: number;

  power_factor_a: number;
  power_factor_b: number;
  power_factor_c: number;
  power_factor_t: number;
  pfa: number;
  pfb: number;
  pfc: number;
  pfsum: number;

  apparent_power_a: number;
  apparent_power_b: number;
  apparent_power_c: number;
  apparent_power_t: number;
  sa: number;
  sb: number;
  sc: number;
  ssum: number;

  frequency: number;

  // Thermal sensors (GY-906 / MLX90614)
  thermal_t1: number;
  thermal_t2: number;
  thermal_t3: number;
  thermal_amb1: number;
  thermal_amb2: number;
  thermal_amb3: number;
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

  // Vibration (MPU6050 in g)
  vibration_rms_x: number;
  vibration_rms_y: number;
  vibration_rms_z: number;
  vibPanelRms: number;
  vibCbMechRms: number;
  vibTrunkingRms: number;
  vibPeakAcc: number;
  vibCrestFactor: number;

  // Environment (DHT22)
  dht_temp: number;
  dht_humidity: number;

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

let activeDeviceId = 1111; // Default to HDT-LV-SG01 from ir4lv.sql

function getBaseDevice(devId: number) {
  const found = memoryMirror.devices.find(d => d.device_id === devId);
  return found || memoryMirror.devices[0];
}

// Current In-Memory State
let currentState: SwitchgearState = buildInitialState(activeDeviceId);

function buildInitialState(devId: number): SwitchgearState {
  const dev = getBaseDevice(devId);
  const vA = dev.voltage_a || 244.3;
  const vB = dev.voltage_b || 244.1;
  const vC = dev.voltage_c || 243.8;
  const cA = dev.current_a || 412.5;
  const cB = dev.current_b || 428.0;
  const cC = dev.current_c || 408.2;
  const pTot = dev.active_power_t || 265.9;
  const t1 = dev.thermal_t1 || 52.3;
  const t2 = dev.thermal_t2 || 68.7; // Hotspot
  const t3 = dev.thermal_t3 || 53.1;
  const dhtT = dev.dht_temp || 28.0;
  const dhtH = dev.dht_humidity || 51.5;

  return {
    id: dev.id,
    deviceId: dev.device_id,
    userId: dev.user_id,
    name: dev.name,
    nominalVoltage: 400,
    ratedCurrent: 630,
    status: t2 > 65 ? 'WARNING' : 'NORMAL',
    healthIndex: t2 > 65 ? 68.4 : 96.0,

    voltage_a: vA,
    voltage_b: vB,
    voltage_c: vC,
    line_voltage_ab: dev.line_voltage_ab || 244.3,
    line_voltage_bc: dev.line_voltage_bc || 0.0,
    line_voltage_ca: dev.line_voltage_ca || 244.3,
    uan: vA,
    ubn: vB,
    ucn: vC,
    uab: dev.line_voltage_ab || 244.3,
    ubc: dev.line_voltage_bc || 0.0,
    uca: dev.line_voltage_ca || 244.3,

    current_a: cA,
    current_b: cB,
    current_c: cC,
    ia: cA,
    ib: cB,
    ic: cC,

    active_power_a: dev.active_power_a || 87.8,
    active_power_b: dev.active_power_b || 91.2,
    active_power_c: dev.active_power_c || 86.9,
    active_power_t: pTot,
    pa: dev.active_power_a || 87.8,
    pb: dev.active_power_b || 91.2,
    pc: dev.active_power_c || 86.9,
    psum: pTot,

    reactive_power_a: dev.reactive_power_a || 36.8,
    reactive_power_b: dev.reactive_power_b || 39.5,
    reactive_power_c: dev.reactive_power_c || 37.1,
    reactive_power_t: dev.reactive_power_t || 113.4,
    qa: dev.reactive_power_a || 36.8,
    qb: dev.reactive_power_b || 39.5,
    qc: dev.reactive_power_c || 37.1,
    qsum: dev.reactive_power_t || 113.4,

    power_factor_a: dev.power_factor_a || 0.92,
    power_factor_b: dev.power_factor_b || 0.91,
    power_factor_c: dev.power_factor_c || 0.92,
    power_factor_t: dev.power_factor_t || 0.92,
    pfa: dev.power_factor_a || 0.92,
    pfb: dev.power_factor_b || 0.91,
    pfc: dev.power_factor_c || 0.92,
    pfsum: dev.power_factor_t || 0.92,

    apparent_power_a: dev.apparent_power_a || 95400,
    apparent_power_b: dev.apparent_power_b || 99400,
    apparent_power_c: dev.apparent_power_c || 94200,
    apparent_power_t: dev.apparent_power_t || 289000,
    sa: dev.apparent_power_a || 95400,
    sb: dev.apparent_power_b || 99400,
    sc: dev.apparent_power_c || 94200,
    ssum: dev.apparent_power_t || 289000,

    frequency: dev.frequency || 49.95,

    thermal_t1: t1,
    thermal_t2: t2,
    thermal_t3: t3,
    thermal_amb1: dev.thermal_amb1 || 27.0,
    thermal_amb2: dev.thermal_amb2 || 25.6,
    thermal_amb3: dev.thermal_amb3 || 0.0,
    tempBusbarA: t1,
    tempBusbarB: t2,
    tempBusbarC: t3 > 0 ? t3 : 53.1,
    tempTerminalA: 48.5,
    tempTerminalB: 56.2,
    tempTerminalC: 49.0,
    tempFeeder12: 44.8,
    tempFeeder34: 43.6,
    tempAmbient: dhtT,
    humidity: dhtH,

    vibration_rms_x: dev.vibration_rms_x || 0.17,
    vibration_rms_y: dev.vibration_rms_y || 0.02,
    vibration_rms_z: dev.vibration_rms_z || 1.03,
    vibPanelRms: 2.14,
    vibCbMechRms: 3.42,
    vibTrunkingRms: 1.86,
    vibPeakAcc: 1.15,
    vibCrestFactor: 3.8,

    dht_temp: dhtT,
    dht_humidity: dhtH,

    cbStatus: {
      cb1: dev.field_c1 === 1,
      cb2: dev.field_c2 === 1,
      cb3: dev.field_c3 === 1,
      cb4: dev.field_c4 === 1,
    },

    phaseBTorqueNm: 18.0,
    contactResistanceMicroOhm: 118.5,
    powerLossWatts: 217.3,

    physicsPredictedTempB: 67.4,
    physicsResidual: 1.3,
    lstmPredictedTempB: 69.1,
    lstmResidual: -0.4,
    isolationForestScore: 0.74,

    bmaWeightPhysics: 0.42,
    bmaWeightML: 0.58,
    isTransientOperating: false,

    rulHours: 72.0,
    rulDays: 3.0,
    rulPercentile5: 60.0,
    rulPercentile50: 72.0,
    rulPercentile95: 84.0,
    weibullFailureProb: 0.64,
    meanTimeToFailureHours: 150.3,

    faultMode: 'LOOSE_CONNECTION',
    faultConfidence: 87.4,
    prescriptiveAction: 'Torque check & tighten Phase B busbar bolts to 25 Nm (currently 18 Nm). Perform thermographic survey.',
    urgency: 'HIGH',
    estimatedCostAvoidance: 18900,
    preventedDowntimeHours: 42,

    sensorMode: 'FULL_ARRAY',
    detectionAccuracy: 94.0,
    timestamp: new Date().toISOString(),
    lastSeen: dev.last_seen || new Date().toISOString().replace('T', ' ').substring(0, 19),
  };
}

export function setActiveDevice(deviceId: number): SwitchgearState {
  activeDeviceId = deviceId;
  currentState = buildInitialState(deviceId);
  return currentState;
}

export function getAvailableDevices() {
  return memoryMirror.devices.map(d => ({
    id: d.id,
    deviceId: d.device_id,
    userId: d.user_id,
    name: d.name,
    lastSeen: d.last_seen || '',
    voltageA: d.voltage_a,
    currentA: d.current_a,
    powerTotal: d.active_power_t,
    thermalT1: d.thermal_t1,
    thermalT2: d.thermal_t2,
  }));
}

export function getDeviceFieldMetadata() {
  return memoryMirror.device_fields;
}

export function getDeviceAlerts() {
  return memoryMirror.alerts;
}

// Compute Hybrid Digital Twin evaluation step
export function updateHdtStep(params?: Partial<SwitchgearState>): SwitchgearState {
  if (params) {
    currentState = { ...currentState, ...params };
  }

  // Alias synchronization between new schema and legacy properties
  if (params?.voltage_a !== undefined) currentState.uan = params.voltage_a;
  if (params?.voltage_b !== undefined) currentState.ubn = params.voltage_b;
  if (params?.voltage_c !== undefined) currentState.ucn = params.voltage_c;
  if (params?.current_a !== undefined) currentState.ia = params.current_a;
  if (params?.current_b !== undefined) currentState.ib = params.current_b;
  if (params?.current_c !== undefined) currentState.ic = params.current_c;
  if (params?.thermal_t1 !== undefined) currentState.tempBusbarA = params.thermal_t1;
  if (params?.thermal_t2 !== undefined) currentState.tempBusbarB = params.thermal_t2;
  if (params?.thermal_t3 !== undefined) currentState.tempBusbarC = params.thermal_t3;
  if (params?.dht_temp !== undefined) currentState.tempAmbient = params.dht_temp;
  if (params?.dht_humidity !== undefined) currentState.humidity = params.dht_humidity;

  const currentB = currentState.current_b || currentState.ib;
  const rContactOhm = currentState.contactResistanceMicroOhm * 1e-6;
  const pLoss = Math.pow(currentB, 2) * rContactOhm;
  currentState.powerLossWatts = parseFloat(pLoss.toFixed(1));

  const rTh = 0.145;
  const steadyRise = pLoss * rTh;
  const physicsPred = (currentState.dht_temp || currentState.tempAmbient) + steadyRise + ((currentState.current_a || currentState.ia) * 0.02);
  currentState.physicsPredictedTempB = parseFloat(physicsPred.toFixed(1));
  currentState.physicsResidual = parseFloat((currentState.tempBusbarB - physicsPred).toFixed(2));

  const lstmPred = currentState.tempBusbarB + (currentB > 450 ? 1.4 : -0.3) + (Math.random() * 0.4 - 0.2);
  currentState.lstmPredictedTempB = parseFloat(lstmPred.toFixed(1));
  currentState.lstmResidual = parseFloat((currentState.tempBusbarB - lstmPred).toFixed(2));

  const deltaTemp = Math.max(0, currentState.tempBusbarB - currentState.tempBusbarA);
  const isoScore = Math.min(0.99, Math.max(0.05, 0.15 + (deltaTemp / 20) * 0.7 + (currentState.vibration_rms_z > 1.2 ? 0.15 : 0)));
  currentState.isolationForestScore = parseFloat(isoScore.toFixed(2));

  const isTransient = Math.abs(currentB - 400) > 120;
  currentState.isTransientOperating = isTransient;
  if (isTransient) {
    currentState.bmaWeightPhysics = 0.62;
    currentState.bmaWeightML = 0.38;
  } else {
    currentState.bmaWeightPhysics = 0.38;
    currentState.bmaWeightML = 0.62;
  }

  const tempOverhead = Math.max(0, currentState.tempBusbarB - 55);
  const degradationRate = (tempOverhead * 0.8) + ((25 - currentState.phaseBTorqueNm) * 2.2);

  let rulEst = 150.3;
  if (degradationRate > 0) {
    rulEst = Math.max(12, 150.3 - degradationRate * 3.8);
  }
  currentState.rulHours = parseFloat(rulEst.toFixed(1));
  currentState.rulDays = parseFloat((rulEst / 24).toFixed(1));

  const sigma = 12.0;
  currentState.rulPercentile5 = parseFloat(Math.max(4, rulEst - sigma).toFixed(1));
  currentState.rulPercentile50 = parseFloat(rulEst.toFixed(1));
  currentState.rulPercentile95 = parseFloat((rulEst + sigma).toFixed(1));

  const eta = 150.3;
  const beta = 2.4;
  const tElapsed = Math.max(10, eta - rulEst);
  const weibullProb = 1 - Math.exp(-Math.pow(tElapsed / eta, beta));
  currentState.weibullFailureProb = parseFloat(weibullProb.toFixed(3));

  const currentImbalance = Math.abs(currentB - currentState.current_a) / (currentState.current_a || 1);
  const hi = Math.max(5, 100 - (weibullProb * 50) - (deltaTemp * 2.2) - (currentState.isolationForestScore * 20) - (currentImbalance > 0.1 ? 5 : 0));
  currentState.healthIndex = parseFloat(hi.toFixed(1));

  if (currentState.healthIndex >= 85) {
    currentState.status = 'NORMAL';
    currentState.urgency = 'NONE';
    currentState.faultMode = 'NORMAL';
    currentState.faultConfidence = 96.5;
    currentState.prescriptiveAction = 'System operating within optimal parameters. Next scheduled inspection in 90 days.';
  } else if (currentState.healthIndex >= 60) {
    currentState.status = 'WARNING';
    currentState.urgency = 'HIGH';
    if (currentState.phaseBTorqueNm < 22) {
      currentState.faultMode = 'LOOSE_CONNECTION';
      currentState.faultConfidence = 87.4;
      currentState.prescriptiveAction = `Inspect Phase B Busbar Connection: Re-torque M12 bolts to 25 Nm (detected at ${currentState.phaseBTorqueNm} Nm). Carry out thermographic verification.`;
    } else {
      currentState.faultMode = 'CONTACT_EROSION';
      currentState.faultConfidence = 76.2;
      currentState.prescriptiveAction = 'Inspect circuit breaker contact tips for arcing pitting. Measure micro-ohm resistance.';
    }
  } else {
    currentState.status = 'CRITICAL';
    currentState.urgency = 'IMMEDIATE';
    currentState.prescriptiveAction = 'IMMEDIATE INTERVENTION REQUIRED: Incipient thermal runaway risk on Phase B busbar. Isolate feeder and re-torque bolts.';
  }

  currentState.timestamp = new Date().toISOString();
  currentState.lastSeen = new Date().toISOString().replace('T', ' ').substring(0, 19);

  return currentState;
}

export function getSwitchgearState(): SwitchgearState {
  return currentState;
}

export function getHistoricalRecords(): HistoricalRecord[] {
  return memoryMirror.device_readings.slice(-48).map((r, i) => ({
    id: r.id,
    timestamp: r.recorded_at,
    healthIndex: parseFloat((96 - (i > 30 ? (i - 30) * 1.5 : 0)).toFixed(1)),
    tempBusbarB: r.thermal_t2 || 24.0,
    tempBusbarA: r.thermal_t1 || 23.9,
    currentB: r.current_b || 0,
    vibCbMechRms: r.vibration_rms_z || 1.03,
    rulHours: parseFloat((Math.max(20, 150 - (i > 30 ? (i - 30) * 4 : 0))).toFixed(1)),
    bmaWeightPhysics: 0.38,
    bmaWeightML: 0.62,
    psum: r.active_power_t || 0,
    frequency: r.frequency || 50.0,
    voltageA: r.voltage_a || 244.3,
    voltageB: r.voltage_b || 244.1,
    voltageC: r.voltage_c || 243.8,
  }));
}

export function getPrognosticForecasts(): PrognosticForecastPoint[] {
  const points: PrognosticForecastPoint[] = [];
  const horizons = [
    { label: 'Now', hours: 0 },
    { label: '+6 Hours', hours: 6 },
    { label: '+12 Hours', hours: 12 },
    { label: '+24 Hours', hours: 24 },
    { label: '+48 Hours', hours: 48 },
    { label: '+72 Hours (RUL)', hours: 72 },
    { label: '+5 Days', hours: 120 },
    { label: '+7 Days', hours: 168 },
    { label: '+14 Days', hours: 336 },
    { label: '+30 Days', hours: 720 },
  ];

  const currentTemp = currentState.tempBusbarB;
  const isLoose = currentState.faultMode === 'LOOSE_CONNECTION';
  const currentHealth = currentState.healthIndex;

  horizons.forEach(h => {
    let predT = currentTemp;
    let hi = currentHealth;
    let failProb = currentState.weibullFailureProb;

    if (isLoose) {
      const hNorm = Math.min(1.5, h.hours / 72.0);
      predT = currentTemp + Math.pow(hNorm, 1.8) * 22.0;
      hi = Math.max(0, currentHealth - Math.pow(hNorm, 1.6) * 55.0);
      failProb = Math.min(0.99, currentState.weibullFailureProb + Math.pow(hNorm, 1.4) * 0.35);
    } else {
      predT = currentTemp + (h.hours / 720) * 2.5;
      hi = Math.max(80, currentHealth - (h.hours / 720) * 4.0);
      failProb = Math.min(0.12, 0.02 + (h.hours / 720) * 0.08);
    }

    const uncertainty = 2.5 + Math.sqrt(h.hours) * 0.45;

    points.push({
      timeHorizon: h.label,
      hoursFromNow: h.hours,
      predictedTempB: parseFloat(predT.toFixed(1)),
      upperConfidenceBound95: parseFloat((predT + uncertainty).toFixed(1)),
      lowerConfidenceBound5: parseFloat((predT - uncertainty).toFixed(1)),
      failureThresholdTemp: 90.0,
      projectedHealthIndex: parseFloat(hi.toFixed(1)),
      failureProbability: parseFloat(failProb.toFixed(3)),
    });
  });

  return points;
}

export function getShapContributions(): ShapContribution[] {
  if (currentState.faultMode === 'LOOSE_CONNECTION') {
    return [
      {
        feature: `Phase B Thermal Hotspot (${currentState.tempBusbarB}°C)`,
        contributionPercent: 42.8,
        direction: 'increase_risk',
        description: 'Localized resistive heating at busbar connection due to torque reduction (18 Nm vs nominal 25 Nm).',
      },
      {
        feature: 'Contact Resistance Surge (118.5 μΩ vs 35 μΩ)',
        contributionPercent: 26.4,
        direction: 'increase_risk',
        description: 'I²R thermal dissipation surge (217.3 W) from micro-gap contact interface oxidation.',
      },
      {
        feature: `Vibration RMS Z-axis (${currentState.vibration_rms_z} g)`,
        contributionPercent: 18.2,
        direction: 'increase_risk',
        description: 'MPU6050 mechanical vibration elevation corresponding to loose structural clamping.',
      },
      {
        feature: `Operating Current Load (${currentState.current_b || currentState.ib} A)`,
        contributionPercent: 7.9,
        direction: 'increase_risk',
        description: 'Substantial electrical current flow accelerating quadratic heat generation.',
      },
      {
        feature: `Enclosure Environment (${currentState.dht_temp}°C / ${currentState.dht_humidity}%)`,
        contributionPercent: 4.7,
        direction: 'increase_risk',
        description: 'Tropical humidity & temperature saturation in Sarawak industrial environment.',
      },
    ];
  } else {
    return [
      {
        feature: 'Balanced Phase Voltages & Low Thermal Deltas',
        contributionPercent: 45.0,
        direction: 'decrease_risk',
        description: `Balanced 3-phase voltages (${currentState.voltage_a}V, ${currentState.voltage_b}V, ${currentState.voltage_c}V).`,
      },
      {
        feature: 'Nominal Clamping Torque (25 Nm)',
        contributionPercent: 30.0,
        direction: 'decrease_risk',
        description: 'Normal mechanical clamping maintaining contact resistance <38 μΩ.',
      },
      {
        feature: 'MPU6050 Vibration Baseline (<0.50g RMS)',
        contributionPercent: 15.0,
        direction: 'decrease_risk',
        description: 'Smooth structural operation without mechanical harmonics.',
      },
      {
        feature: 'Grid Frequency Synchronization (50.0 Hz)',
        contributionPercent: 10.0,
        direction: 'decrease_risk',
        description: 'Stable grid frequency conforming to statutory limits.',
      },
    ];
  }
}

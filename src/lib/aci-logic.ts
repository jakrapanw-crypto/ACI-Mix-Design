/**
 * ACI 211.1 Concrete Mix Design Logic
 * Constants and calculation functions based on ACI 211.1-91
 */

export interface MixDesignInputs {
  targetStrength: number; // psi or MPa (we'll stick to one or provide conversion)
  slump: string; // "25-50", "75-100", "150-175"
  maxAggregateSize: number; // mm: 9.5, 12.5, 19, 25, 37.5, 50, 75, 150
  isAirEntrained: boolean;
  exposureCondition: 'mild' | 'moderate' | 'severe';
  finenessModulus: number; // 2.4 to 3.0
  dryRoddedUnitWeightCA: number; // kg/m3
  specificGravityCement: number; // usually 3.15
  specificGravityCA: number;
  specificGravityFA: number;
  absorptionCA: number; // %
  absorptionFA: number; // %
  moistureCA: number; // %
  moistureFA: number; // %
}

export interface MixDesignResult {
  water: number;
  cement: number;
  coarseAggregate: number;
  fineAggregate: number;
  airContent: number;
  totalWeight: number;
  adjustedWater: number;
  adjustedCA: number;
  adjustedFA: number;
}

// Table 6.3.3: Mixing water and air content requirements
// [MSA][SlumpRange] = water (kg/m3)
const WATER_TABLE_NON_AIR: Record<number, Record<string, number>> = {
  9.5: { "25-50": 207, "75-100": 228, "150-175": 243 },
  12.5: { "25-50": 199, "75-100": 216, "150-175": 228 },
  19: { "25-50": 190, "75-100": 205, "150-175": 216 },
  25: { "25-50": 179, "75-100": 193, "150-175": 202 },
  37.5: { "25-50": 166, "75-100": 181, "150-175": 190 },
  50: { "25-50": 154, "75-100": 169, "150-175": 178 },
  75: { "25-50": 130, "75-100": 145, "150-175": 160 },
  150: { "25-50": 113, "75-100": 124, "150-175": 0 }, // 150mm usually low slump
};

const WATER_TABLE_AIR: Record<number, Record<string, number>> = {
  9.5: { "25-50": 181, "75-100": 202, "150-175": 216 },
  12.5: { "25-50": 175, "75-100": 193, "150-175": 205 },
  19: { "25-50": 168, "75-100": 184, "150-175": 197 },
  25: { "25-50": 160, "75-100": 175, "150-175": 184 },
  37.5: { "25-50": 150, "75-100": 165, "150-175": 174 },
  50: { "25-50": 142, "75-100": 157, "150-175": 166 },
  75: { "25-50": 122, "75-100": 133, "150-175": 154 },
  150: { "25-50": 107, "75-100": 119, "150-175": 0 },
};

const AIR_CONTENT_NON_AIR: Record<number, number> = {
  9.5: 3.0, 12.5: 2.5, 19: 2.0, 25: 1.5, 37.5: 1.0, 50: 0.5, 75: 0.3, 150: 0.2
};

const AIR_CONTENT_AIR: Record<number, Record<string, number>> = {
  9.5: { mild: 4.5, moderate: 6.0, severe: 7.5 },
  12.5: { mild: 4.0, moderate: 5.5, severe: 7.0 },
  19: { mild: 3.5, moderate: 5.0, severe: 6.0 },
  25: { mild: 3.0, moderate: 4.5, severe: 6.0 },
  37.5: { mild: 2.5, moderate: 4.5, severe: 5.5 },
  50: { mild: 2.0, moderate: 4.0, severe: 5.0 },
  75: { mild: 1.5, moderate: 3.5, severe: 4.5 },
  150: { mild: 1.0, moderate: 3.0, severe: 4.0 },
};

// Table 6.3.4(a): W/C ratio vs Compressive Strength (28-day)
// Strength in MPa
const WC_TABLE_NON_AIR = [
  { strength: 40, wc: 0.42 },
  { strength: 35, wc: 0.47 },
  { strength: 30, wc: 0.54 },
  { strength: 25, wc: 0.61 },
  { strength: 20, wc: 0.69 },
  { strength: 15, wc: 0.79 },
];

const WC_TABLE_AIR = [
  { strength: 35, wc: 0.39 },
  { strength: 30, wc: 0.45 },
  { strength: 25, wc: 0.52 },
  { strength: 20, wc: 0.60 },
  { strength: 15, wc: 0.70 },
];

// Table 6.3.6: Volume of coarse aggregate per unit volume of concrete
// [MSA][FinenessModulus]
const CA_VOLUME_TABLE: Record<number, Record<number, number>> = {
  9.5: { 2.4: 0.50, 2.6: 0.48, 2.8: 0.46, 3.0: 0.44 },
  12.5: { 2.4: 0.59, 2.6: 0.57, 2.8: 0.55, 3.0: 0.53 },
  19: { 2.4: 0.66, 2.6: 0.64, 2.8: 0.62, 3.0: 0.60 },
  25: { 2.4: 0.71, 2.6: 0.69, 2.8: 0.67, 3.0: 0.65 },
  37.5: { 2.4: 0.75, 2.6: 0.73, 2.8: 0.71, 3.0: 0.69 },
  50: { 2.4: 0.78, 2.6: 0.76, 2.8: 0.74, 3.0: 0.72 },
  75: { 2.4: 0.82, 2.6: 0.80, 2.8: 0.78, 3.0: 0.76 },
  150: { 2.4: 0.87, 2.6: 0.85, 2.8: 0.83, 3.0: 0.81 },
};

function interpolate(x: number, table: { strength: number, wc: number }[]): number {
  if (x >= table[0].strength) return table[0].wc;
  if (x <= table[table.length - 1].strength) return table[table.length - 1].wc;

  for (let i = 0; i < table.length - 1; i++) {
    const p1 = table[i];
    const p2 = table[i + 1];
    if (x <= p1.strength && x >= p2.strength) {
      const ratio = (x - p2.strength) / (p1.strength - p2.strength);
      return p2.wc + ratio * (p1.wc - p2.wc);
    }
  }
  return 0.5;
}

function interpolateCA(msa: number, fm: number): number {
  const row = CA_VOLUME_TABLE[msa];
  const fms = Object.keys(row).map(Number).sort((a, b) => a - b);
  
  if (fm <= fms[0]) return row[fms[0]];
  if (fm >= fms[fms.length - 1]) return row[fms[fms.length - 1]];

  for (let i = 0; i < fms.length - 1; i++) {
    const fm1 = fms[i];
    const fm2 = fms[i + 1];
    if (fm >= fm1 && fm <= fm2) {
      const ratio = (fm - fm1) / (fm2 - fm1);
      return row[fm1] + ratio * (row[fm2] - row[fm1]);
    }
  }
  return row[2.6];
}

export function calculateMix(inputs: MixDesignInputs): MixDesignResult {
  const {
    targetStrength, slump, maxAggregateSize, isAirEntrained, exposureCondition,
    finenessModulus, dryRoddedUnitWeightCA, specificGravityCement,
    specificGravityCA, specificGravityFA, absorptionCA, absorptionFA,
    moistureCA, moistureFA
  } = inputs;

  // 1. Water and Air Content
  const waterTable = isAirEntrained ? WATER_TABLE_AIR : WATER_TABLE_NON_AIR;
  const water = waterTable[maxAggregateSize][slump];
  const airContent = isAirEntrained 
    ? AIR_CONTENT_AIR[maxAggregateSize][exposureCondition]
    : AIR_CONTENT_NON_AIR[maxAggregateSize];

  // 2. W/C Ratio
  const wcTable = isAirEntrained ? WC_TABLE_AIR : WC_TABLE_NON_AIR;
  const wc = interpolate(targetStrength, wcTable);

  // 3. Cement Content
  const cement = water / wc;

  // 4. Coarse Aggregate Content
  const caVolume = interpolateCA(maxAggregateSize, finenessModulus);
  const coarseAggregate = caVolume * dryRoddedUnitWeightCA;

  // 5. Fine Aggregate Content (Volume Method)
  const volWater = water / 1000;
  const volCement = cement / (specificGravityCement * 1000);
  const volCA = coarseAggregate / (specificGravityCA * 1000);
  const volAir = airContent / 100;
  
  const volFA = 1.0 - (volWater + volCement + volCA + volAir);
  const fineAggregate = volFA * specificGravityFA * 1000;

  // 6. Adjustments for Moisture
  const adjustedCA = coarseAggregate * (1 + moistureCA / 100);
  const adjustedFA = fineAggregate * (1 + moistureFA / 100);
  
  const waterFromCA = coarseAggregate * (moistureCA - absorptionCA) / 100;
  const waterFromFA = fineAggregate * (moistureFA - absorptionFA) / 100;
  const adjustedWater = water - waterFromCA - waterFromFA;

  return {
    water,
    cement,
    coarseAggregate,
    fineAggregate,
    airContent,
    totalWeight: water + cement + coarseAggregate + fineAggregate,
    adjustedWater,
    adjustedCA,
    adjustedFA
  };
}

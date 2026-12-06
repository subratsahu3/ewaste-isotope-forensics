export interface IsotopeHubReference {
  id: string;
  region: string;
  country: string;
  primaryComponent: string;
  pb206_204: number;
  pb207_206: number;
  pb208_206: number;
  d124SnPermil: number;
  d65CuPermil: number;
  d7LiPermil: number;
  spread: number;
  typicalDumpingCorridor: string;
}

export const ISOTOPE_HUBS: IsotopeHubReference[] = [
  {
    id: 'shenzhen',
    region: 'Pearl River Delta (Shenzhen)',
    country: 'China',
    primaryComponent: 'Sn-Ag-Cu Lead-Free & Legacy SnPb Solder',
    pb206_204: 18.42,
    pb207_206: 0.848,
    pb208_206: 2.094,
    d124SnPermil: 0.28,
    d65CuPermil: 0.14,
    d7LiPermil: 4.8,
    spread: 0.032,
    typicalDumpingCorridor: 'Shenzhen -> Hong Kong -> Agbogbloshie / Guiyu Informal',
  },
  {
    id: 'penang',
    region: 'Penang Semiconductor Corridor',
    country: 'Malaysia',
    primaryComponent: 'BGA Solder & Copper Leadframes',
    pb206_204: 18.71,
    pb207_206: 0.836,
    pb208_206: 2.118,
    d124SnPermil: -0.19,
    d65CuPermil: 0.42,
    d7LiPermil: 6.1,
    spread: 0.028,
    typicalDumpingCorridor: 'Penang -> Port Klang -> Lagos Informal Dismantling',
  },
  {
    id: 'hsinchu',
    region: 'Hsinchu Fab Cluster',
    country: 'Taiwan',
    primaryComponent: 'High-Purity Cu Interconnects & LiCoO2',
    pb206_204: 18.18,
    pb207_206: 0.859,
    pb208_206: 2.071,
    d124SnPermil: 0.11,
    d65CuPermil: -0.26,
    d7LiPermil: 11.4,
    spread: 0.025,
    typicalDumpingCorridor: 'Kaohsiung -> Manila / Karachi Scrap Broker',
  },
  {
    id: 'busan',
    region: 'Busan / Ulsan Battery & PCB Hub',
    country: 'South Korea',
    primaryComponent: 'NMC Cathode Alloys & PCB Copper',
    pb206_204: 17.96,
    pb207_206: 0.871,
    pb208_206: 2.142,
    d124SnPermil: 0.44,
    d65CuPermil: 0.61,
    d7LiPermil: 14.9,
    spread: 0.029,
    typicalDumpingCorridor: 'Busan -> Bangkok -> Mombasa Unlicensed Smelter',
  },
  {
    id: 'guadalajara',
    region: 'Guadalajara Assembly Belt',
    country: 'Mexico',
    primaryComponent: 'Automotive / Consumer Harness Cu-Sn',
    pb206_204: 18.88,
    pb207_206: 0.824,
    pb208_206: 2.055,
    d124SnPermil: -0.41,
    d65CuPermil: -0.09,
    d7LiPermil: 8.2,
    spread: 0.031,
    typicalDumpingCorridor: 'Manzanillo -> Houston Broker -> Tema Port',
  },
  {
    id: 'dresden',
    region: 'Saxony / EU RoHS Circular Hub',
    country: 'Germany',
    primaryComponent: 'RoHS Certified Sn-Cu & Recycled Cathode',
    pb206_204: 18.08,
    pb207_206: 0.863,
    pb208_206: 2.084,
    d124SnPermil: 0.05,
    d65CuPermil: -0.44,
    d7LiPermil: 9.7,
    spread: 0.024,
    typicalDumpingCorridor: 'Rotterdam -> Antwerp -> Misdeclared "Used Goods" Export',
  },
];

export interface ForensicSampleInput {
  sampleId: string;
  pb207_206: number;
  pb208_206: number;
  d124SnPermil: number;
  d65CuPermil: number;
  d7LiPermil: number;
  recycledBlendFraction: number; // 0..0.5 Secondary smelter blending
}

export interface ProvenanceMatch {
  hub: IsotopeHubReference;
  distance: number;
  posteriorProbPct: number;
}

export interface ForensicsResult {
  matches: ProvenanceMatch[];
  topMatch: ProvenanceMatch;
  isBlendedSecondaryAlloy: boolean;
  confidencePct: number;
  routeSummary: string;
}

function clamp(v: number, lo: number, hi: number): number {
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;
}

export function createSamplePreset(hubId: string, blend = 0.08): ForensicSampleInput {
  const hub = ISOTOPE_HUBS.find((h) => h.id === hubId) ?? ISOTOPE_HUBS[0];
  const mix = ISOTOPE_HUBS[(ISOTOPE_HUBS.indexOf(hub) + 2) % ISOTOPE_HUBS.length];
  return {
    sampleId: `EW-${hub.id.slice(0, 3).toUpperCase()}-2026`,
    pb207_206: Number((hub.pb207_206 * (1 - blend) + mix.pb207_206 * blend).toFixed(4)),
    pb208_206: Number((hub.pb208_206 * (1 - blend) + mix.pb208_206 * blend).toFixed(4)),
    d124SnPermil: Number((hub.d124SnPermil * (1 - blend) + mix.d124SnPermil * blend).toFixed(3)),
    d65CuPermil: Number((hub.d65CuPermil * (1 - blend) + mix.d65CuPermil * blend).toFixed(3)),
    d7LiPermil: Number((hub.d7LiPermil * (1 - blend) + mix.d7LiPermil * blend).toFixed(2)),
    recycledBlendFraction: blend,
  };
}

export function analyzeIsotopeProvenance(sample: ForensicSampleInput): ForensicsResult {
  const pb7 = clamp(sample.pb207_206, 0.78, 0.92);
  const pb8 = clamp(sample.pb208_206, 2.0, 2.22);
  const sn = clamp(sample.d124SnPermil, -1.0, 1.0);
  const cu = clamp(sample.d65CuPermil, -1.0, 1.0);
  const li = clamp(sample.d7LiPermil, 0, 25);

  // Standardized multi-isotope Euclidean/Mahalanobis-scaled distance
  const rawScores = ISOTOPE_HUBS.map((hub) => {
    const zPb7 = (pb7 - hub.pb207_206) / 0.012;
    const zPb8 = (pb8 - hub.pb208_206) / 0.018;
    const zSn = (sn - hub.d124SnPermil) / 0.16;
    const zCu = (cu - hub.d65CuPermil) / 0.18;
    const zLi = (li - hub.d7LiPermil) / 2.2;
    const d = Math.sqrt(zPb7 * zPb7 + zPb8 * zPb8 + zSn * zSn + zCu * zCu + zLi * zLi);
    const likelihood = Math.exp(-0.5 * d * d);
    return { hub, d, likelihood };
  });

  const sumLikelihood = rawScores.reduce((acc, s) => acc + s.likelihood, 0) || 1e-12;
  const matches: ProvenanceMatch[] = rawScores
    .map((s) => ({
      hub: s.hub,
      distance: s.d,
      posteriorProbPct: (s.likelihood / sumLikelihood) * 100,
    }))
    .sort((a, b) => a.distance - b.distance);

  const topMatch = matches[0];
  const isBlendedSecondaryAlloy = topMatch.distance > 1.35 || sample.recycledBlendFraction >= 0.2;
  const confidencePct = clamp(topMatch.posteriorProbPct, 1, 99.9);

  return {
    matches,
    topMatch,
    isBlendedSecondaryAlloy,
    confidencePct,
    routeSummary: topMatch.hub.typicalDumpingCorridor,
  };
}

export function forensicsToCsv(sample: ForensicSampleInput, res: ForensicsResult): string {
  const lines = [
    `# Sample,${sample.sampleId},Pb207/206=${sample.pb207_206},Pb208/206=${sample.pb208_206},d124Sn=${sample.d124SnPermil},d65Cu=${sample.d65CuPermil},d7Li=${sample.d7LiPermil}`,
    'hub_id,country,region,mahalanobis_dist,posterior_prob_pct,corridor',
  ];
  for (const m of res.matches) {
    lines.push(
      `${m.hub.id},${m.hub.country},"${m.hub.region}",${m.distance.toFixed(4)},${m.posteriorProbPct.toFixed(2)},"${m.hub.typicalDumpingCorridor}"`
    );
  }
  return lines.join('\n');
}

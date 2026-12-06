import { describe, expect, it } from 'vitest';
import {
  analyzeIsotopeProvenance,
  createSamplePreset,
  forensicsToCsv,
} from './isotopeForensics';

describe('e-waste isotope forensics model', () => {
  it('correctly identifies unblended origin hub with high posterior probability', () => {
    const sample = createSamplePreset('busan', 0.0);
    const res = analyzeIsotopeProvenance(sample);

    expect(res.topMatch.hub.id).toBe('busan');
    expect(res.confidencePct).toBeGreaterThan(90);
    expect(res.isBlendedSecondaryAlloy).toBe(false);
  });

  it('flags secondary smelting blend when mixing fraction is high', () => {
    const sample = createSamplePreset('shenzhen', 0.35);
    const res = analyzeIsotopeProvenance(sample);
    expect(res.isBlendedSecondaryAlloy).toBe(true);
  });

  it('exports CSV with all 6 reference hubs', () => {
    const sample = createSamplePreset('penang', 0.05);
    const res = analyzeIsotopeProvenance(sample);
    const csv = forensicsToCsv(sample, res);
    expect(csv.trim().split('\n').length).toBe(8);
  });
});

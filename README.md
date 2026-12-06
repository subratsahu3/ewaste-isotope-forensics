# Isotopic Fingerprinting & E-Waste Forensics Lab

Forensic provenance workbench using **multi-isotope trace metal ratios** ($^{207}\text{Pb}/^{206}\text{Pb}$, $^{208}\text{Pb}/^{206}\text{Pb}$, $\delta^{124}\text{Sn}$, $\delta^{65}\text{Cu}$, $\delta^{7}\text{Li}$) to trace illegally dumped solder, PCB copper, and lithium-ion battery alloys back to regional manufacturing hubs.

## Features
- **Bayesian Multi-Isotope Provenance Solver**: Computes standardized Mahalanobis distance and posterior origin probability across 6 global electronics manufacturing regions.
- **Secondary Smelter Blend Detection**: Flags re-melted mixed alloys via residual distance thresholds.
- **Dual Isotope Biplots & Chain-of-Custody Export**: Plots Pb and Sn-Cu provenance fields and exports forensic CSV evidence tables.

## Local Verification
```bash
npm install
npm test
npm run build
```

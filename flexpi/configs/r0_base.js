// Step A, trained 2026-12-09, evaluated 2026-12-10. The baseline before pretraining: tacpair_full with j_p tied to j_v, in the 56-D format, 10 epochs.
FlexFig.config({
  id: 'r0_base',
  name: 'R0 base',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56'},
  results: {sr: [29, 18, 8], lscr: .685, env: 'fixed'},
  control: 'rv0_vision',
  note: 'tacpair_full (10 pads) with j_p tied to j_v, in the 56-D format with the robot vector, trained 10 epochs (31,930 steps in 10.5 h on 8 × H200). The control for R1–R4, R0np and the separate-touch-expert runs; its vision control is Rv0, 2 points ahead.',
  cfg: 'bench2dex_b2d3_r0_tacpair_full.yaml'
});

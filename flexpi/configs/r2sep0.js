// 2026-12-12. R2 (touch dropped in 50%) with a zero-init touch expert.
FlexFig.config({
  id: 'r2sep0',
  name: 'R2sep-0',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', texp: 'zero', mforce: 'drop50'},
  results: {sr: [30, 16, 9], lscr: .705, env: 'fixed'},
  control: 'r0sep0',
  note: 'R0sep-0 plus modality forcing. Forcing removes the task-73 gain: 9.3 points below R0sep-0 (p = 0.087; task 73 −24, p = 0.018) and 3.3 below R2 (p = 0.60).',
  cfg: 'bench2dex_b2d3_r2sep0_tacexpert_zero_mforce.yaml'
});

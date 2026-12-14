// 2026-12-11, trained 2026-12-11 to 12-12. R2 (touch dropped in 50%) with the touch expert copied from vision.
FlexFig.config({
  id: 'r2sepv',
  name: 'R2sep-v',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', texp: 'copy', mforce: 'drop50'},
  results: {sr: [27, 19, 8], lscr: .640, env: 'fixed'},
  control: 'r2_mforce',
  note: 'R2 with its own touch expert, copied from vision. 4.0 points below R2 (p = 0.47; task 73 −16, p = 0.096) and 10.0 below R0sep-0 (p = 0.058; task 73 −26, p = 0.016).',
  cfg: 'bench2dex_b2d3_r2sepv_tacexpert_copy_mforce.yaml'
});

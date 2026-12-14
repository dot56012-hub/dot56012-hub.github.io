// 2026-12-12, our best model. R0sep-0 plus the DINO stream of the original FlexPi (DINOv3 features through the vision blocks).
FlexFig.config({
  id: 'r0sep0d',
  name: 'R0sep-0D',
  ours: true,
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', texp: 'zero', dino: true},
  results: {sr: [28, 30, 16], lscr: .743, env: 'fixed'},
  control: 'r0sep0',
  note: 'R0sep-0 plus DINOv3 features of the three cameras. Best so far: 12.7 points above R0 (p = 0.020) and 10.7 above Rv0 (p = 0.030). Against R0sep-0, +3.3 (p = 0.57): task 32 +22 (p = 0.026; the brush is placed in 32 of 50 episodes, not 20), task 73 −10 (p = 0.31). Trained 2026-12-12, 31,930 steps on 8 × H200. Evals without touch, DINO or RGB are running (2026-12-13).',
  cfg: 'bench2dex_b2d3_r0sep0d_tacexpert_zero_dino.yaml'
});

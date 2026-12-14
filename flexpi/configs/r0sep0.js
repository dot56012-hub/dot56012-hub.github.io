// 2026-12-10, trained 2026-12-11. R0 with a separate touch expert started from scratch (zero init).
FlexFig.config({
  id: 'r0sep0',
  name: 'R0sep-0',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', texp: 'zero'},
  results: {sr: [29, 19, 21], lscr: .717, env: 'fixed'},
  control: 'r0_base',
  note: 'R0 with its own touch expert, zero init. 9.3 points above R0 (p = 0.058), all of it on task 73 (+26, p = 0.004); 7.3 above Rv0 (p = 0.16). Same data and budget as R0 (10 epochs on 8 × H200).',
  cfg: 'bench2dex_b2d3_r0sep0_tacexpert_zero.yaml'
});

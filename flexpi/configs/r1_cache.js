// Step A, trained 2026-12-09, evaluated 2026-12-11. R0 plus a KV cache across calls (2 past frames).
FlexFig.config({
  id: 'r1_cache',
  name: 'R1 + KV cache',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', hist: 2},
  results: {sr: [21, 13, 8], lscr: .605, env: 'fixed'},
  control: 'r0_base',
  note: 'Does reading the previous two calls help? Also report the history-reliance probe (past frames swapped with another episode’s) and the deploy latency. It does not: 8.7 points below R0 (p = 0.094) and 10.7 below Rv0 (p = 0.025). Trained on 2026-12-09 in 13.2 h on 8 × H200.',
  cfg: 'bench2dex_b2d3_r1_cache.yaml'
});

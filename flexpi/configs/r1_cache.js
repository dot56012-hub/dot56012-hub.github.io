// Step A, trained 2026-12-09. R0 plus a KV cache across calls (2 past frames).
FlexFig.config({
  id: 'r1_cache',
  name: 'R1 + KV cache',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', hist: 2},
  results: {text: 'trained, evals queued'},
  control: 'r0_base',
  note: 'Does reading the previous two calls help? Also report the history-reliance probe (past frames swapped with another episode’s) and the deploy latency. Trained on 2026-12-09 in 13.2 h on 8 × H200. Queued evals: all inputs, and vision on the first call only.',
  cfg: 'bench2dex_b2d3_r1_cache.yaml'
});

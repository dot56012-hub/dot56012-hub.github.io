// Planned 2026-12-07. R0 plus a KV cache across calls (2 past frames).
FlexFig.config({
  id: 'r1_cache',
  name: 'R1 + KV cache',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'unified', hist: 2},
  results: {text: 'planned, priority 1'},
  control: 'r0_base',
  note: 'Does reading the previous two calls help? Also report the history-reliance probe (past frames swapped with another episode’s) and the deploy latency.',
  cfg: 'bench2dex_b2d3u_tacpair_full_kv2.yaml'
});

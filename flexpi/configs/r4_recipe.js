// Step A, trained 2026-12-09 to 12-10. The candidate pretraining recipe: KV cache, modality forcing and view forcing together.
FlexFig.config({
  id: 'r4_recipe',
  name: 'R4 all three',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', hist: 2, mforce: 'drop50', vforce: 'on'},
  results: {sr: [23, 8, 6], lscr: .582, env: 'fixed'},
  control: 'r1_cache',
  note: 'Checks that the cache and both forcings work together (cached frames keep their presence masks). Together they lose 12 points to R0 (task 32: 8 vs 18), the lowest step-A result.',
  cfg: 'bench2dex_b2d3_r4_cache_mvforce.yaml'
});

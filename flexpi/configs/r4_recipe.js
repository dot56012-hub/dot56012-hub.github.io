// Step A, training since 2026-12-09. The candidate pretraining recipe: KV cache, modality forcing and view forcing together.
FlexFig.config({
  id: 'r4_recipe',
  name: 'R4 all three',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', hist: 2, mforce: 'drop50', vforce: 'on'},
  results: {text: 'training'},
  control: 'r1_cache',
  note: 'Checks that the cache and both forcings work together (cached frames keep their presence masks). Training since 2026-12-09 (the full 10 epochs); done early on 12-10.',
  cfg: 'bench2dex_b2d3_r4_cache_mvforce.yaml'
});

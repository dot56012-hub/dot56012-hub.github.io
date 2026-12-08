// Planned 2026-12-07. The candidate pretraining recipe: KV cache, modality forcing and view forcing together.
FlexFig.config({
  id: 'r4_recipe',
  name: 'R4 all three',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'unified', hist: 2, mforce: 'drop10', vforce: 'on'},
  results: {text: 'planned, priority 2'},
  control: 'r1_cache',
  note: 'Checks that the cache and both forcings work together (cached frames keep their presence masks). If time is short, run it for 5k steps as an integration check.',
  cfg: 'bench2dex_b2d3u_tacpair_full_kv2_mforce_vforce.yaml'
});

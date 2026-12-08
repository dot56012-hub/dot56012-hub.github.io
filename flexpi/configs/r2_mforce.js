// Planned 2026-12-07. R0 plus modality forcing: the whole touch stream missing in 50% of samples.
FlexFig.config({
  id: 'r2_mforce',
  name: 'R2 + modality forcing',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'unified', mforce: 'drop50'},
  results: {text: 'planned, priority 1'},
  control: 'r0_base',
  note: 'Evaluate with and without touch. Keep it only if success with touch and touch reliance stay at R0’s level; without touch it should come close to Rv0.',
  cfg: 'bench2dex_b2d3u_tacpair_full_mforce.yaml'
});

// Step A, trained 2026-12-09. R0 plus modality forcing: the touch input dropped in 50% of samples, its future still predicted.
FlexFig.config({
  id: 'r2_mforce',
  name: 'R2 + modality forcing',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', mforce: 'drop50'},
  results: {text: 'trained, evals queued'},
  control: 'r0_base',
  note: 'Evaluate with and without touch. The dropped samples still predict the future touch from vision (the tac05force recipe, where vision learned to stand in for touch), so keep it only if success with touch and touch reliance stay at R0’s level; without touch it should come close to Rv0. Trained on 2026-12-09 in 10.5 h on 8 × H200. Queued evals: all inputs, and vision on the first call only; the no-touch eval is not queued yet.',
  cfg: 'bench2dex_b2d3_r2_mforce.yaml'
});

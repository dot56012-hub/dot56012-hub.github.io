// Step A, trained 2026-12-09. R0 plus view forcing: one pad, one hand's pads or one wrist camera hidden; its future still predicted.
FlexFig.config({
  id: 'r3_vforce',
  name: 'R3 + view forcing',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', vforce: 'on'},
  results: {text: 'trained, evals queued'},
  control: 'r0_base',
  note: 'Evaluate with all inputs, one pad lost, the right hand’s pads lost and one wrist camera lost, against R0 under the same losses. Also score the predicted future of a hidden pad against copying its last frame. Trained on 2026-12-09 in 10.6 h on 8 × H200. Queued evals: all inputs, and vision on the first call only; the lost-input evals are not queued yet.',
  cfg: 'bench2dex_b2d3_r3_vforce.yaml'
});

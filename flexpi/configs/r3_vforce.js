// Step A, trained 2026-12-09, evaluated 2026-12-11. R0 plus view forcing: one pad, one hand's pads or one wrist camera hidden; its future still predicted.
FlexFig.config({
  id: 'r3_vforce',
  name: 'R3 + view forcing',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', vforce: 'on'},
  results: {sr: [29, 11, 8], lscr: .645, env: 'fixed'},
  control: 'r0_base',
  note: 'Evaluate with all inputs, one pad lost, the right hand’s pads lost and one wrist camera lost, against R0 under the same losses. Also score the predicted future of a hidden pad against copying its last frame. With all inputs: 4.7 points below R0 (p = 0.34), task 32 down 14 (p = 0.065). Trained on 2026-12-09 in 10.6 h on 8 × H200; the lost-input evals were not run.',
  cfg: 'bench2dex_b2d3_r3_vforce.yaml'
});

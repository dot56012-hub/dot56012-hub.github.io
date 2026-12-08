// Planned 2026-12-07. R0 plus view forcing: one pad, one hand's pads or one wrist camera hidden; its future still predicted.
FlexFig.config({
  id: 'r3_vforce',
  name: 'R3 + view forcing',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'unified', vforce: 'on'},
  results: {text: 'planned, priority 1'},
  control: 'r0_base',
  note: 'Evaluate with all inputs, one pad lost, the right hand’s pads lost and one wrist camera lost, against R0 under the same losses. Also score the predicted future of a hidden pad against copying its last frame.',
  cfg: 'bench2dex_b2d3u_tacpair_full_vforce.yaml'
});

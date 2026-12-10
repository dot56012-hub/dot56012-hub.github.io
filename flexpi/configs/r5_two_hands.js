// Planned 2026-12-07, deferred to step C. R0 trained on two embodiments: tasks 26/32/73 (iiwa7 + Sharpa) and task 27 (UR5 + Wuji).
FlexFig.config({
  id: 'r5_two_hands',
  name: 'R5 + task 27',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', data: 'b2d3_27'},
  results: {text: 'deferred to step C'},
  control: 'r0_base',
  note: 'Tests the slots across two hands: adding UR5 + Wuji should not hurt tasks 26, 32 and 73. Task 27 success goes here in the note (published: 48% vision-only, 56–58% with touch).',
  cfg: 'bench2dex_b2d3u27_tacpair_full.yaml'
});

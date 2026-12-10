// Step A, trained 2026-12-09. The baseline before pretraining: tacpair_full with j_p tied to j_v, in the 56-D format, 10 epochs.
FlexFig.config({
  id: 'r0_base',
  name: 'R0 base',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56'},
  results: {text: 'trained, evals queued'},
  control: 'rv0_vision',
  note: 'tacpair_full (10 pads) with j_p tied to j_v, in the 56-D format with the robot vector, trained 10 epochs. The control for R1–R4 and R0np; its vision control is Rv0. “Vision on the first call only” means later calls hide every camera, so the policy runs on touch and proprio. Trained on 2026-12-09: 31,930 steps in 10.5 h on 8 × H200. Queued evals: all inputs, and vision on the first call only.',
  cfg: 'bench2dex_b2d3_r0_tacpair_full.yaml'
});

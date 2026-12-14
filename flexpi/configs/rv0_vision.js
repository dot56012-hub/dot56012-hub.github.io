// Step A, trained 2026-12-09, evaluated 2026-12-10. Vision only, full fine-tune, in the 56-D format: the control for R0.
FlexFig.config({
  id: 'rv0_vision',
  name: 'Rv0 vision',
  settings: {touch: false, adapt: 'full', slots: 'u56'},
  results: {sr: [25, 19, 14], lscr: .713, env: 'fixed'},
  control: 'vision_full',
  note: 'vision_full in the 56-D format with the robot vector, trained 10 epochs. The control for R0; with the cache, Rv1 is the control for R1. Trained on 2026-12-09 in 10.5 h on 8 × H200. Trained 10 more epochs (Rv0c, 20 in all) it reaches 61 / 150.',
  cfg: 'bench2dex_b2d3_rv0_vision_full.yaml'
});

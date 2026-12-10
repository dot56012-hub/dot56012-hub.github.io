// Step A, trained 2026-12-09. Vision only, full fine-tune, in the 56-D format: the control for R0.
FlexFig.config({
  id: 'rv0_vision',
  name: 'Rv0 vision',
  settings: {touch: false, adapt: 'full', slots: 'u56'},
  results: {text: 'trained, evals queued'},
  control: 'vision_full',
  note: 'vision_full in the 56-D format with the robot vector, trained 10 epochs. The control for R0; with the cache, Rv1 is the control for R1. Trained on 2026-12-09 in 10.5 h on 8 × H200. Queued evals: all inputs.',
  cfg: 'bench2dex_b2d3_rv0_vision_full.yaml'
});

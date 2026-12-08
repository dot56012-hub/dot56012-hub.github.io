// Vision only, whole video expert fine-tuned: the matched control for tacpair_full.
FlexFig.config({
  id: 'vision_full',
  name: 'vision_full',
  settings: {touch: false, adapt: 'full'},
  results: {sr: [22, 20, 5], lscr: .590, env: 'fixed'},
  note: 'Vision only, whole video expert fine-tuned. Matched control for tacpair_full. Rv0, the control for R0, is this config trained 10 epochs (bench2dex_b2d3_rv0_vision_full).',
  cfg: 'bench2dex_b2d3_vision_full.yaml'
});

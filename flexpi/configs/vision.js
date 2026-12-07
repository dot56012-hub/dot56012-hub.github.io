// Vision only, video expert trained with LoRA.
FlexFig.config({
  id: 'vision',
  name: 'vision',
  settings: {touch: false, adapt: 'shared'},
  results: {sr: [16, 23, 1], lscr: .495, env: 'old'},
  note: 'Vision only, LoRA. Matched control for tiled and tacpair_base.',
  cfg: 'bench2dex_b2d3_vision.yaml'
});

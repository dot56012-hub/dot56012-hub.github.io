// Vision only, video expert trained with LoRA.
FlexFig.config({
  id: 'vision',
  name: 'vision',
  settings: {touch: false, adapt: 'shared'},
  results: {sr: [16, 23, 1], lscr: .495, env: 'old'},
  note: 'Vision only, LoRA. Matched control for tiled and tacpair_base. In the fixed eval env it scores 19 · 10 · 1 (30 / 150, mean LSCR .458).',
  cfg: 'bench2dex_b2d3_vision.yaml'
});

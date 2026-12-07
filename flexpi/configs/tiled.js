// First touch design: all ten pads tiled into one image that reuses the camera RoPE cells and the vision LoRA.
FlexFig.config({
  id: 'tiled',
  name: 'tiled',
  settings: {touch: true, enc: 'composite', rope: 'shared', emb: false, vra: true, adapt: 'shared'},
  results: {sr: [8, 7, 1], lscr: .387, env: 'old'},
  control: 'vision',
  note: 'First touch design: one tiled touch image sharing the vision LoRA and its RoPE cells.',
  cfg: 'bench2dex_b2d3_tiled.yaml'
});

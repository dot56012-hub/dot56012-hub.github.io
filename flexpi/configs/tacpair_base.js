// tiled plus six changes: per-pad encoding, 64 px pads, own touch LoRA, modality and cell embeddings, pair-wise RoPE.
FlexFig.config({
  id: 'tacpair_base',
  name: 'tacpair_base',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'split'},
  results: {sr: [13, 13, 0], lscr: .430, env: 'old'},
  control: 'vision',
  note: 'tiled plus six changes: per-pad encoding, 64 px pads, own touch LoRA, modality and cell embeddings, pair-wise RoPE.',
  cfg: 'bench2dex_b2d3_tacpair_base.yaml'
});

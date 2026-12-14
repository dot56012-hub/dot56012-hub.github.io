// tacpair_base with LoRA off (full fine-tuning). Our model until step A (2026-12-09); R0 is it in the 56-D format.
FlexFig.config({
  id: 'tacpair_full',
  name: 'tacpair_full',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full'},
  results: {sr: [25, 13, 10], lscr: .638, env: 'fixed'},
  control: 'vision_full',
  note: 'tacpair_base with LoRA off. The reliance probe shows it uses touch, gated by contact.',
  cfg: 'bench2dex_b2d3_tacpair_full.yaml',
  // Extra rows in the details panel when this preset is selected (no tag, so no badge in the figure).
  marks: {
    outer: {rows: [['Measured', 'contact changes the vision keys and values the action reads only from layer 8 on; layers 0–7 are exactly unchanged']]},
    joint: {rows: [['Measured', 'vision → touch attention 5–18% per layer without contact, +2–5 points in contact; action → touch up to 33% in layer 13']]}
  }
});

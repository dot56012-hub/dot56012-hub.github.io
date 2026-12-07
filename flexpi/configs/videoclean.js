// tacpair_full with vision tokens blocked from reading touch tokens in the joint layers.
FlexFig.config({
  id: 'videoclean',
  name: 'VideoClean',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: false, adapt: 'full'},
  results: {text: 'not trained'},
  control: 'tacpair_full',
  note: 'tacpair_full with vision blocked from reading touch. The run was cancelled on 2026-12-06 before it started.',
  cfg: 'bench2dex_b2d3_tacpair_full_videoclean.yaml'
});

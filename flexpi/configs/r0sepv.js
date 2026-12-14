// 2026-12-10, trained 2026-12-11. R0 with a separate touch expert copied from the vision blocks.
FlexFig.config({
  id: 'r0sepv',
  name: 'R0sep-v',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', texp: 'copy'},
  results: {sr: [23, 18, 11], lscr: .665, env: 'fixed'},
  control: 'r0sep0',
  note: 'R0sep-0 with the touch expert copied from vision, so step 0 equals R0. Copying loses: 11.3 points below the zero init (p = 0.030; task 73 −20, p = 0.051) and 2.0 below R0 (p = 0.78).',
  cfg: 'bench2dex_b2d3_r0sepv_tacexpert_copy.yaml'
});

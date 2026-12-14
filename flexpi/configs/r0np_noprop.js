// Step A, trained 2026-12-09 to 12-10. R0 without proprio input: is proprio enough on these contact-rich tasks?
FlexFig.config({
  id: 'r0np_noprop',
  name: 'R0np no proprio',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', prop: 'off'},
  results: {sr: [18, 18, 2], lscr: .555, env: 'fixed'},
  control: 'r0_base',
  note: 'R0 with the proprio token zeroed in training and deploy. A published claim is that proprio alone suffices on many contact-rich tasks and touch matters only for some contact patterns; R0np against R0 and Rv0 tests what touch adds once proprio is gone. Without proprio R0 loses 11.3 points (task 73: 2 vs 8), so proprio matters here. A vision-only run without proprio (Rv0np) was not launched.',
  cfg: 'bench2dex_b2d3_r0np_tacpair_full_noprop.yaml'
});

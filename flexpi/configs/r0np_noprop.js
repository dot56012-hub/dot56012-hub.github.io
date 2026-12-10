// Step A, training since 2026-12-09. R0 without proprio input: is proprio enough on these contact-rich tasks?
FlexFig.config({
  id: 'r0np_noprop',
  name: 'R0np no proprio',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', prop: 'off'},
  results: {text: 'training'},
  control: 'r0_base',
  note: 'R0 with the proprio token zeroed in training and deploy. A published claim is that proprio alone suffices on many contact-rich tasks and touch matters only for some contact patterns; R0np against R0 and Rv0 tests what touch adds once proprio is gone. A vision-only run without proprio (Rv0np) is not launched. Training since 2026-12-09; done early on 12-10. Planned evals: all inputs, and vision on the first call only.',
  cfg: 'bench2dex_b2d3_r0np_tacpair_full_noprop.yaml'
});

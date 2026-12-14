// Step A, trained 2026-12-09 to 12-10. Vision-only with the KV cache: control for R1.
FlexFig.config({
  id: 'rv1_vision_cache',
  name: 'Rv1 vision + cache',
  settings: {touch: false, adapt: 'full', slots: 'u56', hist: 2},
  results: {sr: [24, 18, 7], lscr: .650, env: 'fixed'},
  control: 'rv0_vision',
  note: 'Does history help vision alone? Against R1 it shows whether touch beats vision once both read the past. History costs vision 6 points too (Rv0 58 / 150).',
  cfg: 'bench2dex_b2d3_rv1_vision_cache.yaml'
});

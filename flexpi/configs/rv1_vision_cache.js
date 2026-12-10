// Step A, training since 2026-12-09. Vision-only with the KV cache: control for R1.
FlexFig.config({
  id: 'rv1_vision_cache',
  name: 'Rv1 vision + cache',
  settings: {touch: false, adapt: 'full', slots: 'u56', hist: 2},
  results: {text: 'training'},
  control: 'rv0_vision',
  note: 'Does history help vision alone? Against R1 it shows whether touch beats vision once both read the past. Training since 2026-12-09; done early on 12-10.',
  cfg: 'bench2dex_b2d3_rv1_vision_cache.yaml'
});

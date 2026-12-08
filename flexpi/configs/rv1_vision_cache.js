// Planned 2026-12-07. Vision-only with the KV cache: control for R1.
FlexFig.config({
  id: 'rv1_vision_cache',
  name: 'Rv1 vision + cache',
  settings: {touch: false, adapt: 'full', slots: 'unified', hist: 2},
  results: {text: 'planned, priority 2'},
  control: 'rv0_vision',
  note: 'Does history help vision alone? Against R1 it shows whether touch beats vision once both read the past.',
  cfg: 'bench2dex_b2d3u_vision_full_kv2.yaml'
});

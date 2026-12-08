// Planned 2026-12-07. The new baseline before pretraining: tacpair_full with unified slots and j_p tied to j_v, 10 epochs.
FlexFig.config({
  id: 'r0_base',
  name: 'R0 base',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'unified'},
  results: {text: 'planned, priority 1'},
  control: 'rv0_vision',
  note: 'tacpair_full with unified 96-D slots and j_p tied to j_v, trained 10 epochs. The control for R1–R5; also run under the same lost-input modes as R2 and R3.',
  cfg: 'bench2dex_b2d3u_tacpair_full.yaml'
});

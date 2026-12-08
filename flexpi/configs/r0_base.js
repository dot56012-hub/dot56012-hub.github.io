// Planned 2026-12-07; on 54-D since 2026-12-08. The baseline before pretraining: tacpair_full with j_p tied to j_v, 10 epochs.
FlexFig.config({
  id: 'r0_base',
  name: 'R0 base',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'b2d'},
  results: {text: 'planned, priority 1'},
  control: 'vision_full',
  note: 'tacpair_full (54-D joints, 10 pads) with j_p tied to j_v, trained 10 epochs. The control for R1–R4; also run under the same lost-input modes as R2 and R3. Its vision control Rv0 (bench2dex_b2d3_rv0_vision_full) has the vision_full settings.',
  cfg: 'bench2dex_b2d3_r0_tacpair_full.yaml'
});

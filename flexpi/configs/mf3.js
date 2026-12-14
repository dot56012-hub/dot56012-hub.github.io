// 2026-12-13. Modality forcing over RGB, DINO and touch, with the touch tower warm-started from R0sep-0D.
FlexFig.config({
  id: 'mf3',
  name: 'MF3',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', texp: 'ckpt', dino: true, mforce: 'mf3'},
  results: {text: 'queued'},
  control: 'r0sep0d',
  note: 'Does forcing need a touch expert that already knows touch? Forcing on a zero-init touch expert (R2sep-0) or a copied one (R2sep-v) lost the task-73 gain. MF3 drops RGB, DINO and touch with probability 0.5 each, and loads the touch tower from R0sep-0D. Same tasks and budget (10 epochs). Queued on 8 × H200 on 2026-12-13; to be evaluated with all inputs, without touch, without DINO and without RGB.',
  cfg: 'bench2dex_b2d3_mf3_tacwarm_dino.yaml'
});

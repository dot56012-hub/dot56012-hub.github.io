// 2026-12-13. MF3, but every sample keeps RGB or DINO.
FlexFig.config({
  id: 'mf3v',
  name: 'MF3-V',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', jtie: true, slots: 'u56', texp: 'ckpt', dino: true, mforce: 'mf3v'},
  results: {text: 'queued'},
  control: 'mf3',
  note: 'MF3 without the samples that have no camera stream: when RGB and DINO are both drawn absent, one comes back at random. Queued with MF3; same four evals.',
  cfg: 'bench2dex_b2d3_mf3v_tacwarm_dino.yaml'
});

/* The list of config files, and what the results in them mean.
   To add a preset or a setting: create configs/<name>.js and add '<name>' to the list at the bottom.
   The list order is the order of the preset buttons and table columns. See README.md. */

FlexFig.study({
  tasks: ['26', '32', '73'],      // Bench2Dex task ids; results.sr has one number per task
  episodes: 50,                   // evaluation scenes per task
  evals: {                        // results.env must be one of these keys
    fixed: {label: 'fixed eval env', text: 'evaluated 2026-12-06 with the table textures restored and no clamp on the state anchor.'},
    old:   {label: 'old eval env', text: 'evaluated 2026-12-04. Table textures were missing, so most scenes had a black table, and the state anchor was clamped.'}
  },
  refs: [                         // baselines shown next to every result
    {name: 'GR00T N1.7 tactile (released checkpoint, our eval)', sr: [10, 9, 2], lscr: .440, env: 'old'}
  ],
  about: 'All runs start from the same pretrained FlexPi checkpoint and train on Bench2Dex tasks 26, 32 and 73 together, with the same three cameras, and are evaluated on the same 50 scenes per task. The runs up to VideoClean train for 20k steps at global batch 64 (6.3 epochs) on 54-D joints. The step-A runs (R0–R4, Rv0, Rv1, and R0np from 2026-12-09) train for 10 epochs (31,930 steps at global batch 64) in the 56-D pretraining format with j_p tied to j_v, so compare them with each other, not with the earlier runs. R5 waits for step C. The separate-touch-expert runs (R0sep-0, R0sep-v, R2sep-0, R2sep-v and R0sep-0D, from 2026-12-10) and MF3 / MF3-V (2026-12-13) use the step-A recipe and budget, so compare them with R0, R2 and Rv0. The page opens on our best model, R0sep-0D. Click a column name to load that preset.'
});

FlexFig.load([
  'vision',
  'tiled',
  'tacpair_base',
  'vision_full',
  'tacpair_full',
  'videoclean',
  // step A, before pretraining (planned 2026-12-07, trained from 2026-12-09)
  'rv0_vision',
  'r0_base',
  'r1_cache',
  'r2_mforce',
  'r3_vforce',
  'r4_recipe',
  'rv1_vision_cache',
  'r0np_noprop',
  'r5_two_hands',
  // separate touch expert (from 2026-12-10), DINO (12-12) and three-stream forcing (12-13)
  'r0sep0',
  'r0sepv',
  'r2sep0',
  'r2sepv',
  'r0sep0d',
  'mf3',
  'mf3v'
]);

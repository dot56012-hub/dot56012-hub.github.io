/* EXAMPLE ONLY. This file is not in configs/index.js, so the page does not load it.
   To use it: copy it to configs/<your_name>.js, edit it, and add '<your_name>' to the list in configs/index.js.
   Everything below is a placeholder showing the format; it does not describe a real run. */

// 1. A new setting: adds one row of buttons. Leave this part out if your preset only uses existing settings.
FlexFig.setting({
  key: 'ttt',                        // letters, digits and _; configs use it in their settings
  group: 'Test-time training',       // the box the row goes in; a new name makes a new box
  label: 'Test-time update',
  default: 'off',                    // every existing preset gets this value, so it keeps matching
  options: [
    {value: 'off', label: 'off'},
    {value: 'action', label: 'action expert',
      caption: 'One sentence added under the figure when this option is on.',
      marks: {                       // badge and/or detail rows on figure blocks (block ids in README.md)
        exp_a: {tag: 'TTT', rows: [['Test-time update', 'which weights change, from which signal, how often']]},
        out_a: {rows: [['Test-time loss', 'the loss used at test time']]}
      }}
  ]
  // disabledWhen: s => !s.touch     // optional: grey the row out in some states
});

// 2. A preset. Settings you leave out take their defaults.
FlexFig.config({
  id: 'tacpair_full_ttt',            // letters, digits and _; its link is #tacpair-full-ttt
  name: 'tacpair_full + TTT',
  author: 'your name',
  settings: {touch: true, enc: 'per_sensor', rope: 'pair', emb: true, vra: true, adapt: 'full', ttt: 'action'},
  results: {text: 'not evaluated yet'}, // later: {sr: [n26, n32, n73], lscr: 0.6, env: 'fixed'}
  control: 'tacpair_full',
  note: 'One sentence on what this run changes.',
  cfg: 'bench2dex_b2d3_tacpair_full_ttt.yaml'
});

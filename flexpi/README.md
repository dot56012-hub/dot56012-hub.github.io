# FlexPi architecture figure

An interactive figure of the FlexPi model with touch, published at <https://dot56012-hub.github.io/flexpi/>.

Each button changes one setting and redraws the figure, the block details and the attention mask. A **preset** (a "config") is a named set of those settings, usually one trained run, together with its results.

## Files

| File | What it holds |
|---|---|
| `index.html` | page layout and styles |
| `figure.js` | the drawing, the built-in settings and the loader; you don't need to edit it to add a preset or a setting |
| `configs/index.js` | the list of config files (in button order), the tasks, the evaluation environments and the baselines |
| `configs/<name>.js` | one file per preset or contribution |
| `configs/example.js` | a template; it is not in the list, so the page doesn't load it |
| `plan/index.html` | the pretraining plan for the week of 7 December 2026 (runs R0–R5, Rv0, Rv1, R0np), at <https://dot56012-hub.github.io/flexpi/plan/>; plain HTML, edit it directly |

## Add a preset

1. Copy `configs/example.js` to `configs/<your_name>.js`. Delete the `FlexFig.setting` part if you only use existing settings.
2. Fill in `FlexFig.config({...})`. The fields are listed below.
3. Add `'<your_name>'` to the list at the bottom of `configs/index.js`.
4. Open the page and check it. If a config file has a mistake, a red box at the top of the page lists it, and the page skips the parts it can't use.

### Config fields

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | letters, digits and `_`. The page link is the id with `_` written as `-`, for example `#tacpair-full` |
| `name` | no | button and column label; defaults to `id` |
| `settings` | yes | `{key: value}` for the settings this run uses. Keys you leave out take their default. Values must be one of the setting's option values (see below) |
| `results` | no | `{sr: [one success count per task], lscr: 0.638, env: 'fixed'}`, or `{text: 'training'}` before there are numbers. `env` must be a key of `evals` in `configs/index.js` |
| `control` | no | id of the matched control preset; its result is shown next to this one |
| `note` | no | one or two sentences shown with the result |
| `cfg` | no | the training config file name |
| `author` | no | adds an "Added by" row to the table |
| `ours` | no | `true` adds "(ours)" to the label; the page opens on the first preset with it |
| `marks` | no | extra details on figure blocks while this preset is selected; same format as option marks below |

Two presets can't have identical settings: the page can only select one of them. If your run differs in something the buttons don't show yet, add a setting for it.

### Built-in settings

| Key | Values (default in bold) |
|---|---|
| `dino` | **`false`**, `true` (DINOv3 features of each camera as a stream of their own, drawn in its own lane: it shares the video expert's weights with RGB and its future is predicted; not with `vra: false`) |
| `touch` | **`true`**, `false` |
| `enc` | `'composite'` (tiled 2×5, 128² per pad), **`'per_sensor'`** (each pad alone, 64²) |
| `rope` | `'shared'` (camera RoPE cells), **`'pair'`** (own grid, time-only with vision) |
| `emb` | `false`, **`true`** (modality + cell embeddings) |
| `vra` | **`true`**, `false` (vision reads touch; `false` is VideoClean) |
| `texp` | **`'shared'`** (touch runs through the video expert's blocks), `'zero'`, `'copy'`, `'ckpt'` (touch gets its own expert, a full-weight twin of every block, started from zero init, from a copy of the vision blocks, or from R0sep-0D's touch tower; needs `adapt: 'full'`) |
| `adapt` | `'shared'` (one LoRA r64), `'split'` (LoRA r64 per stream; touch only), **`'full'`** (full fine-tune) |
| `jtie` | **`false`** (j_v and j_p drawn independently), `true` (j_p tied to j_v) |
| `slots` | **`'b2d'`** (54-D joints), `'u56'` (the 56-D pretraining format: grippers 0–1, arms 2–15, hands 16–55, plus a learned vector per robot on the proprio token; touch keeps the 10-pad hand row) |
| `hist` | **`0`**, `2` (KV cache: the action also reads the current frames of the 2 previous calls, kept as keys and values beside the sequence; the figure draws them as a separate store; not with `dino`) |
| `mforce` | **`'off'`**, `'drop50'` (modality forcing: the whole touch input dropped in 50% of samples; its future is still predicted from vision), `'mf3'` (RGB, DINO and touch each dropped in 50%; needs `dino`), `'mf3v'` (as `'mf3'`, but RGB or DINO is always kept) |
| `vforce` | **`'off'`**, `'on'` (view forcing: one pad, one hand's pads and each wrist camera hidden with probability 0.5 each, drawn independently; a hidden unit's future is still predicted; not with `dino`) |
| `prop` | **`'on'`**, `'off'` (no proprio: the proprio token is zeroed in training and deploy; actions are still deltas from the live joint state) |
| `data` | **`'b2d3'`** (iiwa7 + Sharpa), `'b2d3_27'` (adds task 27, UR5 + Wuji; needs `slots: 'u56'`) |

`enc`, `rope`, `emb`, `vra`, `texp`, `jtie` and `mforce` only count when `touch` is `true`. `mode`, `jv` and `jp` are view settings (training or deploy, and the j flags). They are never part of a preset.

The presets `r0_base` … `r5_two_hands`, `rv0_vision`, `rv1_vision_cache` and `r0np_noprop` are the step-A runs (planned 2026-12-07, trained from 2026-12-09); R5 waits for step C. `r0sep0`, `r0sepv`, `r2sep0`, `r2sepv` and `r0sep0d` add a separate touch expert (from 2026-12-10) and, in `r0sep0d`, DINO. `r0sep0d` is our best model and the only preset with `ours: true`, so the page opens on it. `mf3` and `mf3v` (2026-12-13) still have `results: {text: 'queued'}`: when a run's evals finish, replace the text with its `sr`, `lscr` and `env`.

## Add a setting

Call `FlexFig.setting({...})` in your config file, before the presets that use it. This adds a row of buttons. Existing presets get the default value, so they still match. See `configs/example.js`.

| Field | Meaning |
|---|---|
| `key` | letters, digits and `_` |
| `label` | the row label |
| `group` | the box the row goes in; a new name makes a new box |
| `options` | at least two: `{value, label, marks, caption, disabledWhen, fallback}` |
| `default` | the value for presets that don't set it; defaults to the first option's value |
| `disabledWhen` | optional function of the current state, e.g. `s => !s.touch`; greys the row out and leaves it out of preset matching |

An option can show up in the figure in two ways:

- **`marks`**: `{blockId: {tag: 'TTT', rows: [['Label', 'text'], ...]}}`. A `tag` draws a small purple badge on the block. `rows` are added to the details panel when someone clicks that block. Keep tags under 18 characters.
- **`caption`**: a sentence added under the figure while the option is on.

Block ids:

| Id | Block |
|---|---|
| `ctx` | instruction, proprio and cross-attention context (top row) |
| `in_v`, `in_t`, `in_a` | camera input, touch input, noisy action chunk |
| `dino`, `vae`, `inproj` | DINOv3 encoder (drawn when `dino` is on), Wan2.2 VAE, action input projection |
| `tok_v`, `tok_d`, `tok_t`, `tok_a` | vision (camera-latent), DINO, touch and action tokens |
| `outer`, `joint` | outer layers 0–6 and 23–29, joint layers 7–22 |
| `exp_v`, `exp_t`, `exp_a` | video expert, touch expert (drawn when `texp` is not `'shared'`), action expert |
| `out_v`, `out_d`, `out_t`, `out_a` | future video, future DINO (drawn when `dino` is on), future touch, action chunk out |

## Changes that need `figure.js`

Badges and detail rows cover most new methods. Edit `figure.js` if a setting has to change the drawing itself, for example a new stream lane, a different token count or a new arrow, or if it changes the attention mask:

- `draw()` builds the SVG. Lanes sit at `Y = {v:106, t:252, a:398}` on a 1120 × 566 canvas. With `hist` on, the KV cache is drawn as a store below the experts. With `dino` on, DINO is drawn as a modality of its own: a lane between RGB and touch (`Y.d = 252`) with its DINOv3 encoder, tokens and future-DINO output, and everything below it moves down by `H.d + 46`; blocks drawn at fixed positions below the vision lane go through `low()` and are listed in `LOW` so their badges move too. With a separate touch expert, the expert row splits into a video box and a touch box.
- `DET` holds the details text for each block.
- `can(row, col)` is the attention-mask rule behind "Who reads whom".
- The built-in settings are the `setting({...})` calls near the top.

## View it locally

Open `index.html` in a browser; no server or build step is needed. If your browser refuses to load the config files from disk, run `python3 -m http.server` in this folder and open <http://localhost:8000/>.

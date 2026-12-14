/* FlexPi architecture figure: the drawing and its built-in settings.
   Configs (presets) and extra settings live in configs/, one file per contribution; configs/index.js lists them.
   Adding a config or a setting never needs a change here. See README.md. */
(function () {
'use strict';

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SETTINGS = [], SBY = {}, CONFIGS = [], PROBLEMS = [];
const STUDY = {tasks: [], episodes: 0, evals: {}, refs: [], about: ''};
let FILE = 'figure.js', BUILTIN = true;
const problem = m => { PROBLEMS.push(m); console.warn('[FlexFig] ' + m); };

/* Blocks of the figure. A setting option or a config can mark any of them (badge + detail rows). */
const BLOCKS = ['ctx','in_v','in_t','in_a','dino','vae','inproj','tok_v','tok_d','tok_t','tok_a','outer','joint','exp_v','exp_t','exp_a','out_v','out_d','out_t','out_a'];
const ANCHOR = {cache:[930,584],ctx:[928,18],in_v:[212,104],in_t:[200,250],in_a:[186,396],dino:[328,250],vae:[328,106],inproj:[328,404],tok_v:[474,98],tok_d:[474,238],tok_t:[474,238],
  tok_a:[474,398],outer:[930,108],joint:[812,482],exp_v:[764,500],exp_t:[764,500],exp_a:[930,500],out_v:[1104,120],out_d:[1104,266],out_t:[1104,266],out_a:[1104,404]};

function checkMarks(m, where) {
  if (m == null) return;
  if (typeof m !== 'object') return problem(`${where}: marks must be an object keyed by block id`);
  for (const [b, x] of Object.entries(m)) {
    if (!BLOCKS.includes(b)) problem(`${where}: unknown block "${b}" in marks (blocks: ${BLOCKS.join(', ')})`);
    else if (x && x.tag && String(x.tag).length > 18) problem(`${where}: badge "${x.tag}" on ${b} is long; keep tags under 18 characters`);
  }
}

/* ── Public API, used by the files in configs/ ─────────────────────────── */
function setting(d) {
  const w = FILE;
  if (!d || typeof d.key !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(d.key)) return problem(`${w}: a setting needs a key made of letters, digits and _`);
  if (SBY[d.key]) return problem(`${w}: setting "${d.key}" is already defined`);
  if (!Array.isArray(d.options) || d.options.length < 2) return problem(`${w}: setting "${d.key}" needs at least two options`);
  const s = Object.assign({label: d.key, group: 'More settings', preset: true}, d, {builtin: BUILTIN, file: w});
  if (!('default' in s)) s.default = s.options[0].value;
  if (!s.options.some(o => o.value === s.default)) problem(`${w}: setting "${d.key}": default is not one of its option values`);
  for (const o of s.options) checkMarks(o.marks, `${w}: setting "${d.key}", option "${o.label}"`);
  SETTINGS.push(s); SBY[s.key] = s;
}
function config(c) { CONFIGS.push(Object.assign({}, c, {file: FILE})); }
function study(m) { Object.assign(STUDY, m); }
function load(files) {
  FILE = 'configs/index.js';
  window.addEventListener('error', e => { if (e.filename && /\/configs\//.test(e.filename)) problem(`${e.filename.replace(/^.*\/(configs\/)/, '$1')} line ${e.lineno}: ${e.message}`); });
  let i = 0;
  const next = () => {
    if (i >= files.length) { FILE = '(after loading)'; start(); return; }
    const f = 'configs/' + String(files[i++]).replace(/\.js$/, '') + '.js';
    FILE = f;
    const el = document.createElement('script');
    el.src = f; el.onload = next; el.onerror = () => { problem(`could not load ${f}`); next(); };
    document.head.appendChild(el);
  };
  next();
}
window.FlexFig = {setting, config, study, load, BLOCKS};

/* ── Built-in settings: these change the drawing below ─────────────────── */
const TOUCH_OFF = s => !s.touch;
// DINO (R0sep-0D, 2026-12-12): DINOv3 features of each camera as a second vision token group, through the vision blocks.
setting({key:'dino', group:'Vision stream', label:'DINO features', default:false,
  options:[{value:false,label:'off'},{value:true,label:'DINOv3, through the vision blocks', disabledWhen:s => s.touch && !s.vra, fallback:false,
    caption:'DINO stream (as in the FlexPi pretrain), drawn as a modality of its own: a frozen DINOv3 ViT-B/16 encodes each camera image at 5 of the 9 frames (now, then every 0.4 s), and its 14×14 patch grid is pixel-unshuffled to 7×7 per camera, 147 tokens per frame. DINO shares the video expert’s weights with RGB; it attends RGB with full 3-D RoPE and touch with time-only RoPE. Its 4 future frames are predicted, like the future video: an x0 head, noise shift 6, loss weight 1. The current DINO frame is one more anchor the action reads, and j_d is tied to j_v.'}]});
setting({key:'touch', group:'Touch stream', label:'Touch input', default:true,
  options:[{value:true,label:'on'},{value:false,label:'off'}]});
setting({key:'enc', group:'Touch stream', label:'Touch encoding', default:'per_sensor', disabledWhen:TOUCH_OFF,
  options:[{value:'composite',label:'tiled 2×5, 128² per pad'},{value:'per_sensor',label:'each pad alone, 64²'}]});
setting({key:'rope', group:'Touch stream', label:'Touch position', default:'pair', disabledWhen:TOUCH_OFF,
  options:[{value:'shared',label:'camera RoPE cells'},{value:'pair',label:'own grid, time-only with vision'}]});
setting({key:'emb', group:'Touch stream', label:'Touch embeddings', default:true, disabledWhen:TOUCH_OFF,
  options:[{value:false,label:'none'},{value:true,label:'modality + cell'}]});
setting({key:'vra', group:'Touch stream', label:'Vision reads touch', default:true, disabledWhen:TOUCH_OFF,
  options:[{value:true,label:'yes'},{value:false,label:'no (VideoClean)'}]});
// Separate touch expert (2026-12-10): a full-weight touch twin of every video-expert block.
const TWIN = 'Separate touch expert: each of the 30 video-expert blocks gets a full-weight touch twin (own AdaLN modulation, norms, self-attention, cross-attention and FFN; 4.9 B parameters in all). Touch tokens run only through the twins, vision tokens only through the video blocks. The attention is unchanged: in layers 7–22 both experts’ queries, keys and values meet in one attention, and in the outer layers touch reads only touch, so there it is a tower of its own.';
const notFull = s => s.adapt !== 'full';
setting({key:'texp', group:'Touch stream', label:'Touch weights', default:'shared', disabledWhen:TOUCH_OFF,
  options:[{value:'shared',label:'video expert (shared)'},
    {value:'zero',label:'own expert, zero init', disabledWhen:notFull, fallback:'shared',
      caption:TWIN + ' Zero init: Wan’s own initialization with the three residual output projections (self-attention, cross-attention, last FFN layer) zeroed, so every touch block starts as the identity.'},
    {value:'copy',label:'own expert, copy of vision', disabledWhen:notFull, fallback:'shared',
      caption:TWIN + ' Copy init: each touch block starts as a copy of the vision block at its depth, so step 0 equals the shared-weight model.'},
    {value:'ckpt',label:'own expert, from R0sep-0D', disabledWhen:notFull, fallback:'shared',
      caption:TWIN + ' Warm start (MF3, MF3-V): the touch tower, meaning the 30 touch blocks plus the touch patch embedding, head and embeddings, is loaded from R0sep-0D’s final checkpoint (step 31,930); everything else starts from the FlexPi pretrain as usual.'}]});
setting({key:'adapt', group:'Training and inference', label:'Video expert', default:'full',
  options:[{value:'shared',label:'LoRA r64, shared'},{value:'split',label:'LoRA r64 per stream',disabledWhen:TOUCH_OFF,fallback:'shared'},{value:'full',label:'full fine-tune'}]});
setting({key:'mode', group:'Training and inference', label:'Regime', default:'train', preset:false,
  options:[{value:'train',label:'training'},{value:'deploy',label:'deploy'}]});
setting({key:'jv', group:'Training and inference', label:'j_v (action reads future vision)', default:true, preset:false, disabledWhen:s => s.mode === 'deploy',
  options:[{value:true,label:'1'},{value:false,label:'0'}]});
setting({key:'jp', group:'Training and inference', label:'j_p (action reads future touch)', default:true, preset:false, disabledWhen:s => s.mode === 'deploy' || !s.touch || s.jtie,
  options:[{value:true,label:'1'},{value:false,label:'0'}]});
setting({key:'jtie', group:'Training and inference', label:'j flags', default:false, disabledWhen:TOUCH_OFF,
  options:[{value:false,label:'drawn independently'},{value:true,label:'j_p tied to j_v'}]});
// Before pretraining (step A, 2026-12-07 to 12-09): the pretraining format, a KV cache across calls, modality forcing,
// view forcing and a run without proprio.
setting({key:'slots', group:'Before pretraining', label:'Action format', default:'b2d',
  options:[{value:'b2d',label:'54-D joints'},{value:'u56',label:'56-D slots + robot vector', marks:{ctx:{tag:'robot vector'}},
    caption:'Pretraining format (2026-12-08): actions and proprio use one 56-D joint layout for every robot: grippers 0–1, left arm 2–8, right arm 9–15, left hand 16–35, right hand 36–55 (20 slots per hand). Bench2Dex fills 54 channels and pads the grippers (zero in and out, no loss). The pretrain’s channels 18–33 (grippers, then 7 arm joints per side) warm-start channels 0–15. A learned vector per robot (iiwa7 + Sharpa, YAM + grippers, arm + AgiBot hand), zero-initialized, is added to the proprio token. Touch uses the hand row of a two-row pad layout, so Bench2Dex keeps its 40 touch tokens at the same positions. TouchWAM’s 96-D slots and 67 regions are parked.'}]});
setting({key:'hist', group:'Before pretraining', label:'Past frames', default:0,
  options:[{value:0,label:'none'},{value:2,label:'KV cache, 2 calls', disabledWhen:s => s.dino, fallback:0,
    caption:'KV cache: the sequence is still now + 2 future frames. Beside it, the keys and values of the two previous calls’ now-tokens (0.8 s and 1.6 s back) sit in a cache that only the action reads, in layers 7–22. A past frame reads only its own frame, so its keys and values are the same whether it is current or past: deploy keeps them from earlier calls, training computes them from the loader’s past frames, and the two agree exactly.'}]});
setting({key:'mforce', group:'Before pretraining', label:'Modality forcing', default:'off', disabledWhen:TOUCH_OFF,
  options:[{value:'off',label:'off'},{value:'drop50',label:'touch input dropped in 50%', marks:{in_t:{tag:'drop 50%'}},
    caption:'Modality forcing: in 50% of training samples the whole touch input is dropped. Its now-tokens are masked out (never blanked, since a blank pad means no contact), and its future is still denoised and takes its loss, predicted from vision. One model then also runs without touch.'},
    {value:'mf3',label:'RGB, DINO, touch: 0.5 each', disabledWhen:s => !s.dino, fallback:'off', marks:{in_v:{tag:'drop 50%'}, dino:{tag:'drop 50%'}, in_t:{tag:'drop 50%'}},
      caption:'Modality forcing over three streams (MF3, 2026-12-13): RGB, DINO and touch are each dropped in 50% of training samples, independently. A dropped stream’s now-tokens are masked out and its future is still denoised and takes its loss. If all three are drawn absent, one is put back at random, so 1 sample in 6 has no camera stream at all. One model then runs with any subset of the three.'},
    {value:'mf3v',label:'same, RGB or DINO always kept', disabledWhen:s => !s.dino, fallback:'off', marks:{in_v:{tag:'drop 50%, not both'}, dino:{tag:'drop 50%, not both'}, in_t:{tag:'drop 50%'}},
      caption:'MF3-V (2026-12-13): MF3, but no sample loses both camera streams. When RGB and DINO are both drawn absent, one of them is put back at random, so RGB alone is present in 3/8 of samples, DINO alone in 3/8 and both in 1/4. Touch is dropped in 50%, independently.'}]});
setting({key:'vforce', group:'Before pretraining', label:'View forcing', default:'off',
  options:[{value:'off',label:'off'},{value:'on',label:'pad, hand, wrist cams at 0.5', disabledWhen:s => s.dino, fallback:'off', marks:{in_v:{tag:'view forcing'}, in_t:{tag:'view forcing'}},
    caption:'View forcing: in training, one random pad, one random hand’s pads and each wrist camera are each hidden with probability 0.5, drawn independently per sample. A hidden unit’s now-tokens are masked out and its future is still predicted from the other views. At deploy a lost pad or camera is masked the same way.'}]});
setting({key:'prop', group:'Before pretraining', label:'Proprio input', default:'on',
  options:[{value:'on',label:'on'},{value:'off',label:'off (blanked)', marks:{ctx:{tag:'no proprio'}},
    caption:'No proprio (R0np, 2026-12-09): proprio_dropout 1.0 zeroes the proprio token in training, validation and deploy. The token keeps its slot, so the sequence is the same as with proprio, and it still carries the robot vector. Actions stay deltas from the joint state: the controller adds the live qpos when decoding, but the network never sees it.'}]});
setting({key:'data', group:'Before pretraining', label:'Embodiments', default:'b2d3',
  options:[{value:'b2d3',label:'iiwa7 + Sharpa'},{value:'b2d3_27',label:'+ UR5 + Wuji (task 27)', disabledWhen:s => s.slots !== 'u56', fallback:'b2d3',
    marks:{in_a:{tag:'+ task 27'}},
    caption:'Two embodiments in one model: task 27 (UR5 arms, Wuji hands) joins tasks 26, 32 and 73 in the same 56-D slots (UR5 fills 6 of 7 arm slots per side, Wuji 20 hand slots) and the same hand row of 10 fingertip pads.'}]});
BUILTIN = false;

/* ── State, presets, matching ──────────────────────────────────────────── */
const st = {sel:'joint', band:'joint'};
const jpOf = s => s.jtie && s.touch ? s.jv : s.jp;   // j_p in effect: tied to j_v when jtie is on
const off = (s, S) => !!(s.disabledWhen && s.disabledWhen(S));
const opt = (s, v) => s.options.find(o => o.value === v);
const defaults = () => Object.fromEntries(SETTINGS.map(s => [s.key, s.default]));
const presetState = c => { const P = defaults(); for (const s of SETTINGS) if (s.preset && s.key in c.settings) P[s.key] = c.settings[s.key]; return P; };
const byId = id => CONFIGS.find(c => c.id === id);
function match() {
  for (const c of CONFIGS) {
    const P = Object.assign({}, st, presetState(c));
    for (const s of SETTINGS) if (!s.preset) P[s.key] = st[s.key];
    if (SETTINGS.every(s => !s.preset || (off(s, P) && off(s, st)) || P[s.key] === st[s.key])) return c;
  }
  return null;
}
function normalize() {
  for (let pass = 0; pass < 3; pass++) for (const s of SETTINGS) {
    if (off(s, st)) continue;
    const o = opt(s, st[s.key]);
    if (o && !(o.disabledWhen && o.disabledWhen(st))) continue;
    const ok = s.options.filter(x => !(x.disabledWhen && x.disabledWhen(st)));
    st[s.key] = o && 'fallback' in o ? o.fallback : (ok.find(x => x.value === s.default) || ok[0] || s.options[0]).value;
  }
}
function loadPreset(c) {
  const P = presetState(c), N = Object.assign({}, st, P);
  for (const s of SETTINGS) if (s.preset && (s.key in c.settings || !off(s, N))) st[s.key] = P[s.key];
  normalize();
}
const cur = () => { const m = match(); return Object.assign({}, st, {id: m ? m.id : 'custom', tpf: st.enc === 'composite' ? 160 : 40}); };

/* Marks from the active setting options and from the matched config. */
function marks() {
  const out = {};
  const add = (m, src) => { if (!m) return; for (const [b, x] of Object.entries(m)) if (ANCHOR[b] && x) (out[b] = out[b] || []).push(Object.assign({src}, x)); };
  for (const s of SETTINGS) { if (off(s, st)) continue; const o = opt(s, st[s.key]); if (o) add(o.marks, [s.label, o.label]); }
  const c = match(); if (c) add(c.marks, null);
  return out;
}

/* ── Text helpers ──────────────────────────────────────────────────────── */
const SEP = v => !!(v.touch && v.texp && v.texp !== 'shared');   // touch has its own expert
const DN = v => !!v.dino;                                          // DINO stream
const MF = v => v.touch && v.dino && (v.mforce === 'mf3' || v.mforce === 'mf3v') ? v.mforce : '';   // forcing over RGB, DINO, touch
const INIT = {zero:'zero init', copy:'copy of vision', ckpt:'from R0sep-0D'};
const VIS = v => DN(v) ? 'RGB and DINO' : 'vision';
const ads = v => v.adapt === 'full' ? 'fully fine-tuned' : v.adapt === 'split' ? 'LoRA r64 per stream' : v.touch ? 'shared LoRA r64' : 'LoRA r64';
const adl = v => v.adapt === 'full' ? 'No LoRA: every weight of the video expert trains' + (SEP(v) ? '; touch tokens use the touch expert, which trains fully too.' : v.touch ? '; vision and touch share all of them.' : '.')
  : v.adapt === 'split' ? 'Vision tokens: LoRA r64 on attention. Touch tokens: their own LoRA r64 on attention and FFN (RoutedLoRALinear).'
  : 'LoRA r64 (α 64) on attention; base weights frozen' + (v.touch ? '; touch tokens use the vision adapter.' : '.');
const AD = v => v.slots === 'u56' ? 56 : 54;              // action / proprio width
const U = v => v.slots === 'u56';                          // the 56-D pretraining format
const two = v => v.data === 'b2d3_27';                     // task 27 (UR5 + Wuji) in the training data
const pastRow = v => v.hist ? [['Past (KV cache)', `not in this sequence: the now-tokens of the ${v.hist} previous calls are kept as keys and values in a separate cache that only the action reads (see the KV cache block)`]] : [];

/* ── Block details: one entry per clickable block ──────────────────────── */
const DET = {
  ctx: v => ({t:'Instruction and proprio', s:'x', rows:[['Text','per-episode task instruction → umT5 embeddings (4096-d), cached offline'],
    ['Proprio', U(v) ? 'qpos_t in the 56-D slot layout (Bench2Dex: grippers zero) → MLP → one token appended to the text context' : 'qpos_t (54-D) → MLP → one token appended to the text context'],
    ...(U(v) ? [['Robot vector','one learned vector per robot (iiwa7_sharpa, yam_gripper, agibot_hand), zero-initialized, added to the proprio token after proprio dropout, so the robot is always given']] : []),
    ['Read by','cross-attention in every block of both experts'],
    ['Dropout', v.prop === 'off' ? 'proprio_dropout 1.0: the token is zeroed in training, validation and deploy; it keeps its slot' + (U(v) ? ' and carries only the robot vector' : '') : 'proprio_dropout 0: the token is never blanked'],
    ...(v.hist && v.prop !== 'off' ? [['Past frames','each past frame is prefilled with the proprio of its own time, as it was when that frame was the current one']] : [])]}),
  in_v: v => ({t:'Cameras', s:'v', rows:[['Views','stereo-left head camera and both wrist cameras (also given to GR00T)'],['Sizes','480×640 → head 256×320, wrists 128×160'],['Composite','T-shape 384×320 (tshape_384x320)'],['Window','33 frames at 20 Hz; video keeps every 4th, so 9 frames over 1.6 s'],
    ...(v.hist ? [['Past','the current frames of the previous 2 calls (16 and 32 steps back), each encoded on its own like the current frame; at an episode start the first frame is repeated']] : []),
    ...(DN(v) ? [['DINO','each camera image also goes, on its own, through a frozen DINOv3 ViT-B/16 at frames 0, 2, 4, 6, 8 of the 9 (see the DINOv3 block)']] : []),
    ...(MF(v) === 'mf3' ? [['Presence','RGB and DINO are each dropped in 50% of training samples, independently of each other and of touch; if all three streams are drawn absent one is put back at random, so 1 sample in 6 has no camera stream. A dropped stream’s now-tokens are masked out and its future is still predicted']]
      : MF(v) === 'mf3v' ? [['Presence','RGB and DINO are each dropped in 50% of training samples, but never both: when both are drawn absent one is put back at random (RGB alone 3/8, DINO alone 3/8, both 1/4). A dropped stream’s now-tokens are masked out and its future is still predicted']] : []),
    ...(v.vforce === 'on' ? [['View forcing','each wrist camera is hidden with probability 0.5 per training sample, independently: its tile is blanked before the VAE and its tokens are masked out. The head camera is always present']] : [])]}),
  dino: v => !DN(v) ? {t:'DINO encoder', s:'d', p:'DINO is off: the cameras go only through the VAE.'} :
    {t:'DINOv3 encoder', s:'d', rows:[['Model','DINOv3 ViT-B/16 (vit_base_patch16_dinov3.lvd1689m), 768-d, frozen'],
      ['Input','each camera image on its own (head and both wrists), the same frames the VAE gets'],
      ['Frames','5 of the 9: temporal stride 2, keeping the farthest frame (now, +0.4, +0.8, +1.2, +1.6 s)'],
      ['Grid','14×14 patches per camera → 2×2 pixel-unshuffle → 7×7 × 3072 per camera'],
      ['Weights','the FlexPi pretrain (rgb-preview) is RGB + DINO, so its DINO embedder and head load as trained']]},
  in_t: v => !v.touch ? {t:'Touch input', s:'t', p:'Touch is off: no touch tokens and no touch loss (p_present_pointmap = 0).'} :
    {t:'Fingertip touch', s:'t', rows:[['Sensors', two(v) ? '10 fingertip pads per robot (Sharpa on iiwa7, Wuji on UR5), 5 per hand' : '10 Sharpa elastomer pads, 5 per hand'],['Raw','240×240 tacmap per pad, 20 Hz'],
      ...(v.enc === 'composite' ? [['Resize','128×128 per pad'],['Encode','tiled 2×5 (row 1 left hand, row 2 right; thumb → little) into one 256×640 image, one VAE pass']]
        : [['Resize','64×64 per pad (as good as 128 in the linear probe)'],['Encode','each pad through the VAE on its own'],['Order','L little … L thumb, R thumb … R little: hands mirrored, thumbs meet in the middle']]),
      ...(U(v) ? [['Layout','the hand row of the two-row pad layout (rows 2–3 are kept for 4 gripper pads, not built yet), so the 10 pads keep the positions of the 54-D runs']] : []),
      ['Contact','about 10% of frames; one contact covers about 28% of a pad'],
      ['Presence', MF(v) ? 'the whole touch input is dropped in 50% of training samples, independently of RGB and DINO: now-tokens masked out, future still predicted (cross_modal_predict_pointmap)'
        : v.mforce === 'drop50' ? 'the whole touch input is dropped in 50% of training samples: now-tokens masked out, future still predicted (cross_modal_predict_pointmap)' : 'always present in training (p_present_pointmap 1.0)'],
      ...(v.vforce === 'on' ? [['View forcing','one random pad is hidden with probability 0.5 and one random hand’s 5 pads with probability 0.5, independently: their now-tokens are masked out and their future is still predicted']] : [])]},
  in_a: v => ({t:'Action chunk', s:'a', rows:[['Length','32 steps (1.6 s at 20 Hz)'],
    ['Values', U(v)
      ? '56-D slots: grippers 0–1 (zero for Bench2Dex, left out of the loss), left arm 2–8, right arm 9–15, left hand 16–35, right hand 36–55; each joint is placed by name after the normalizer. Deltas from qpos_t'
      : '54 active joints of 58 (two iiwa7 arms, two Sharpa hands), as deltas from qpos_t'],
    ...(two(v) ? [['Task 27','UR5 + Wuji fill 6 + 6 arm slots and 20 + 20 hand slots (slot table from the Wuji URDF)']] : []),
    ['Training','noised by flow matching, shift 1'],['Deploy','starts from noise']]}),
  vae: v => ({t:'Wan2.2 VAE', s:'x', rows:[['Weights','frozen'],['Compression','4× in time, 16× in space, 48 channels'],['Video','9 frames → 3 latent frames: now, +0.8 s, +1.6 s'],
    ...(v.hist ? [['Past','each past frame is encoded alone, exactly like the current frame (the first latent of the causal VAE sees only its own frame)']] : []),
    ...(v.touch ? [['Touch','the same VAE encodes the touch images, with the same 3 latent frames'],['Check','round trip keeps 99.5% of contact pixels with 0 false pixels; a linear probe reads contact area at R² .90']] : [])]}),
  inproj: v => ({t:'Action input projection', s:'a', rows:[['Map',`linear, ${AD(v)} → 1024 per action step`],
    ...(U(v) ? [['Init','channels 0–15 load the FlexPi pretrain’s channels 18–33 (grippers, then 7 arm joints per side), here and in the action head and proprio encoder; the hand channels start new']] : []),
    ['Flow time','enters every block through adaLN modulation']]}),
  tok_v: v => ({t:DN(v) ? 'RGB (camera-latent) tokens' : 'Vision tokens', s:'v', rows:[['Patchify','1×2×2 → 12×10 = 120 per latent frame (head 8×10, each wrist 4×5)'],...pastRow(v),['Now','first latent, kept clean: the anchor every stream can read'],['Future','2 latents, noised (shift 6) and denoised: the video-prediction loss'],['RoPE','3-D (time, row, column) on the 12×10 grid']]}),
  tok_d: v => !DN(v) ? {t:'DINO tokens', s:'d', p:'None: DINO is off.'} : {t:'DINO tokens', s:'d', rows:[
    ['Embed','dino_embedder, 3072 → 3072: 7×7 = 49 tokens per camera, 147 per frame'],
    ['Frames','5: now (kept clean, an anchor like the camera now-tokens) and 4 future frames (+0.4 … +1.6 s), noised (shift 6) and denoised: the future-DINO prediction'],
    ['Total','5 × 147 = 735 tokens, next to the 3 × 120 = 360 camera-latent tokens; the sequence order is [RGB ‖ DINO ‖ touch ‖ action]'],
    ['Weights','the video expert’s vision blocks, like the camera tokens' + (SEP(v) ? ', never the touch expert' : '')],
    ['RoPE','3-D (time, row, column) like the camera tokens; time is the DINO frame index 0–4, the pretrain’s convention'],
    ['Presence', MF(v) ? 'dropped in 50% of training samples (see the cameras block); a dropped DINO stream’s now-tokens are masked out and its future is still predicted' : 'always present (p_present_dino 1.0)']]},
  tok_t: v => !v.touch ? {t:'Touch tokens', s:'t', p:'None: touch is off.'} : {t:'Touch tokens', s:'t', rows:[
    ['Patchify', v.enc === 'composite' ? 'own pt_patch_embedding: 256×640 image → 8×20 = 160 per latent frame, more than the 120 vision tokens' : 'own pt_patch_embedding: 2×2 tokens per pad → 2×20 = 40 per latent frame'],
    ['Total', (n => `3 × ${n} = ${3 * n} (now + 2 future)`)(v.enc === 'composite' ? 160 : 40)],
    ...pastRow(v),
    ['Embeddings', !v.emb ? 'none' : 'one learned modality vector, plus a learned vector per grid cell'],
    ['RoPE', (v.rope === 'shared' ? 'grid starting at (0, 0): touch tokens reuse the row and column positions of camera tokens' : 'own grid from (0, 0); vision ↔ touch pairs rotate by time only in layers 7–22, so touch has no fake camera geometry')
      + (U(v) ? '. Rows 0–1 are the hand row; rows 2–3, columns 6–13, are kept for gripper pads' : '')]]},
  cache: v => ({t:'KV cache across calls', s:'x', p:'Two earlier frames that the action can look back at. They are not tokens of the sequence: nothing is noised or denoised there and nothing takes a loss.',
    rows:[['Holds','for each of the 2 previous calls, the keys and values of its now-tokens (120 vision' + (v.touch ? ' + 40 touch' : '') + ') in each joint layer 7–22'],
      ['Who reads it','only the action tokens: in layers 7–22 the action attends to [cache ‖ current sequence ‖ action]. Vision and touch rows never read it'],
      ['Time','a key is computed at RoPE time 0 when its call is "now", then rotated to −1 / −2 when read (0.8 s / 1.6 s back)'],
      ['Why exact','a frame attends only to itself, the text and its own proprio, so its keys and values are the same whether it is current or past'],
      ['Training','the loader returns the cameras' + (v.touch ? ', touch' : '') + ' and proprio 16 and 32 steps back (the first frame repeats at an episode start); each runs the deploy prefill with gradients'],
      ['Deploy','each call keeps its prefill (kv_entry) in a 2-entry queue, cleared at reset; on the first calls the oldest entry repeats. Execution horizon 16 = one step back'],
      ['Cost','the action reads 320 more keys per joint layer at deploy; no extra prefill']]}),
  tok_a: v => ({t:'Action tokens', s:'a', rows:[['Count','32, one per step'],['Noise','flow matching, shift 1'],['Mask','full attention within the chunk']]}),
  outer: v => ({t:'Outer layers 0–6 and 23–29', s:'x', p:'14 of 30 layers (HBridge, bottom and top ratio 0.25). Each stream attends only to itself: ' + (DN(v) ? 'RGB to RGB, DINO to DINO' : 'vision to vision') + ', touch to touch, action to action. Text and proprio still enter through cross-attention.'
    + (SEP(v) ? ' Touch runs on the touch expert’s weights here, so in these 14 layers touch is a separate tower.' : ''), rows:[]}),
  joint: v => ({t:'Joint layers 7–22', s:'x', p:'16 layers with one masked attention over every stream. Each expert keeps its own weights; they share the attention (24 heads × 128).',
    rows:[...(DN(v) ? [['RGB ↔ DINO','both directions, full 3-D RoPE; DINO counts as vision for everything else']] : []),
      ...(v.touch ? [['Vision ↔ touch', (v.vra ? 'both directions' : 'touch reads vision; vision never reads touch') + '; ' + (v.rope === 'pair' ? 'time-only RoPE for these pairs' : 'shared RoPE grid, touch on camera cells')]] : []),
      ...(SEP(v) ? [['Weights','each token computes its queries, keys, values, output and FFN with its own expert: touch with the touch twin, ' + VIS(v) + ' with the video block. The attention over them is one']] : []),
      ['Action reads','the now-tokens of ' + (v.touch ? VIS(v) + ' and touch' : VIS(v)) + (v.hist ? ', and those of the 2 previous calls' : '') + '; future tokens only when j_v' + (DN(v) ? ' / j_d' : '') + (v.touch ? ' / j_p' : '') + ' = 1' + (DN(v) || (v.touch && v.jtie) ? ' (' + [DN(v) && 'j_d', v.touch && v.jtie && 'j_p'].filter(Boolean).join(' and ') + ' = j_v)' : '')],
      ...(v.hist ? [['Past tokens','read only their own frame (vision ⇄ touch of the same instant). Current-frame tokens never read them, so a frame’s keys and values are the same whether it is current or past, and the cache across calls is exact']] : []),
      ...(v.mforce === 'drop50' || MF(v) || v.vforce === 'on' ? [['Dropped or hidden','per sample, the now-tokens of a dropped stream or a hidden pad or camera are cut from every row and column of the mask, in every layer (each keeps only its own diagonal); their future tokens stay and are predicted from the rest']] : []),
      ['Nobody reads','the action tokens']]}),
  exp_v: v => ({t:'Video expert', s:'v', rows:[['Model','Wan2.2-TI2V-5B DiT: 30 layers, d 3072, FFN 14336'],
    ['Tokens', SEP(v) ? VIS(v) + ' only; touch has its own expert (see the touch expert block)' : v.touch ? VIS(v) + ' and touch, through the same weights (touch keeps its own patch embedding and head)' : VIS(v)],
    ['Training', adl(v)],['Init','FlexPi pretrain, flexpi-pretrain-rgb-preview (step 270k)' + (DN(v) ? ', an RGB + DINO model' : '')]]}),
  exp_t: v => !SEP(v) ? {t:'Touch expert', s:'t', p:v.touch ? 'None: touch tokens run through the video expert’s blocks (Touch weights = shared).' : 'Touch is off.'} :
    {t:'Touch expert', s:'t', rows:[['Blocks','30, each a full twin of the video block at its depth: own AdaLN modulation, norms, self-attention q/k/v/o, cross-attention and FFN (DiTBlock, d 3072, FFN 14336)'],
      ['Size','4.9 B parameters, on top of the 5 B video expert'],
      ['Routing','the touch tokens (the trailing group of the video-expert sequence) run only through these blocks; ' + VIS(v) + ' tokens only through the video blocks'],
      ['Init', v.texp === 'zero' ? 'zero: Wan’s initialization with self_attn.o, cross_attn.o and ffn[2] zeroed, so each touch block starts as the identity (all-zero weights would not train)'
        : v.texp === 'copy' ? 'copy: each touch block is a copy of the pretrained vision block at its depth, so step 0 equals the shared-weight model'
        : 'from R0sep-0D: the 30 touch blocks and the touch patch embedding, head and embeddings of R0sep-0D’s final checkpoint (step 31,930), which trained them from zero init on these tasks. The rest of the model starts from the FlexPi pretrain'],
      ['Training','fully trained with the rest of the model']]},
  exp_a: v => ({t:'Action expert', s:'a', rows:[['Model','ActionDiT: 30 layers, d 1024, FFN 4096'],['Attention','24 heads × 128, the same layout as the video expert, so the two share one attention'],['Training','always fully trained, with the proprio encoder' + (v.touch ? ' and the touch patch embedding and head' : '')]]}),
  out_v: v => ({t:'Future video', s:'v', rows:[['Head','video head → flow velocity for the 2 future latents'],['Loss','flow matching, weight 1, on every training sample'],
    ...(MF(v) ? [['Dropped RGB','when the RGB input is dropped, its future stays a target, predicted from the streams that are present (cross_modal_predict_video)']] : []),
    ...(v.vforce === 'on' ? [['Hidden camera','the future of a hidden wrist camera stays a target, predicted from the other views']] : []),['Deploy','not generated']]}),
  out_d: v => !DN(v) ? {t:'Future DINO', s:'d', p:'DINO is off.'} : {t:'Future DINO', s:'d', rows:[
    ['Head','DINO head (proj_out, 3072 → 3072: the 2×2-unshuffled 768-d DINO features of each token) → the clean features of the 4 future DINO frames (x0 prediction)'],
    ['Loss','denoising loss on those features, noise shift 6, weight 1 (lambda_dino), on every training sample' + (MF(v) ? ', including those whose DINO input is dropped: there the future DINO is predicted from the streams that are present (cross_modal_predict_dino)' : '')],
    ['Deploy','not generated']]},
  out_t: v => !v.touch ? {t:'Future touch', s:'t', p:'Touch is off.'} : {t:'Future touch', s:'t', rows:[['Head','pt_head → flow velocity for the 2 future touch latents'],
    ['Loss', 'flow matching, weight 1 (lambda_tactile), on every training sample' + (v.mforce === 'drop50' || MF(v) ? ', including the 50% whose touch input is dropped: there the future touch is predicted from ' + (MF(v) ? 'the streams that are present' : 'vision') : '')],
    ...(v.vforce === 'on' ? [['Hidden pad','the future of a hidden pad stays a target, predicted from the other pads and vision']] : []),['Deploy','not generated']]},
  out_a: v => ({t:'Action chunk out', s:'a', rows:[['Output', U(v) ? '32 × 56 slots; the 54 filled ones are de-normalized and added to qpos_t' : '32 × 54 joint deltas, de-normalized and added to qpos_t'],['Deploy','10 flow steps; the first 16 actions (0.8 s) run, then the policy is queried again'],
    ['Loss', 'flow matching, weight 1' + (U(v) ? ', averaged over the filled slots only' : '')]]})
};

/* ── Figure ────────────────────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
let fig;
const T = (x, y, s, c = 'sub', a = 'start') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${esc(s)}</text>`;
const R = (x, y, w, h, c, rx = 6, sty = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${c}"${sty ? ` style="${sty}"` : ''}/>`;
const W = (x1, y1, x2, y2, s, f) => `<path d="M${x1} ${y1}L${x2} ${y2}" class="wire w-${s}${f ? ' flow' : ''}" marker-end="url(#ah-${s})"/>`;
const blk = (id, s, inner, dim) => `<g class="blk s-${s}${st.sel === id ? ' sel' : ''}${dim ? ' off' : ''}" data-id="${id}" tabindex="0" role="button" aria-label="${esc(DET[id](cur()).t)}">${inner}</g>`;
const COL = {v:'var(--vis)', d:'var(--dino)', t:'var(--tac)', a:'var(--act)', x:'var(--muted)'};
const DEFS = '<defs>' + Object.entries(COL).map(([k, c]) => `<marker id="ah-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:${c}"/></marker>`
  + `<pattern id="grid-${k}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" style="fill:${c}"/><path d="M6 0V6H0" style="fill:none;stroke:#fff;stroke-opacity:.6"/></pattern>`
  + `<pattern id="hatch-${k}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" style="fill:color-mix(in srgb,${c} 14%,#fff)"/><line x1="0" y1="0" x2="0" y2="5" style="stroke:${c};stroke-width:2"/></pattern>`).join('')
  + '<radialGradient id="blob"><stop offset="0" style="stop-color:var(--tac);stop-opacity:.9"/><stop offset="1" style="stop-color:var(--tac);stop-opacity:0"/></radialGradient></defs>';
const Y = {v:106, d:252, t:252, a:398}, H = {v:100, d:100, t:100, a:76};   // Y.t and Y.a move down when the DINO lane is drawn
const mid = k => Y[k] + H[k] / 2;
const cam = (x, y) => R(x, y, 60, 48, 'box', 3) + `<polygon points="${x+6},${y+44} ${x+54},${y+44} ${x+46},${y+28} ${x+14},${y+28}" style="fill:color-mix(in srgb,var(--vis) 30%,#fff)"/>`
  + `<rect x="${x+21}" y="${y+20}" width="8" height="10" rx="1" style="fill:var(--vis)"/><circle cx="${x+39}" cy="${y+25}" r="4.5" style="fill:var(--vis)"/>`
  + [0, 30].map(d => R(x + d, y + 48, 30, 24, 'box', 3) + `<path d="M${x+d+8} ${y+72}Q${x+d+15} ${y+55} ${x+d+22} ${y+72}" style="fill:color-mix(in srgb,var(--vis) 40%,#fff)"/>`).join('');
const tagOf = (k, v) => SEP(v) ? (k === 't' ? 'own expert' : '') : v.adapt === 'full' ? '' : v.adapt === 'split' ? (k === 't' ? 'touch LoRA' : 'vision LoRA') : (v.touch ? 'shared LoRA' : 'LoRA');
// token frames at x 348–474: the first (now) kept clean, the rest noised; future frames fade in deploy
const frames = (top, h, n, w, step, sk, dep) => { let q = ''; for (let i = 0; i < n; i++) q += `<rect x="${348 + i * step}" y="${top}" width="${w}" height="${h}" rx="2" class="tk${i && dep ? ' gone' : ''}" style="fill:url(#${i ? 'hatch' : 'grid'}-${sk})"/>`; return q; };
// blocks drawn at fixed positions below the vision lane; they move down by the DINO lane's height
const LOW = ['in_t','in_a','inproj','tok_t','tok_a','joint','exp_v','exp_t','exp_a','out_t','out_a','cache'];

function draw() {
  const v = cur(), dep = st.mode === 'deploy', tch = v.touch, trn = !dep, jv = trn && st.jv, jp = trn && jpOf(st) && tch, ad = AD(v);
  // DINO is drawn as its own modality: a lane between RGB and touch (sequence order RGB, DINO, touch, action)
  const dn = DN(v), sh = dn ? H.d + 46 : 0;
  Y.t = 252 + sh; Y.a = 398 + sh;
  const low = s => sh ? `<g transform="translate(0 ${sh})">${s}</g>` : s;
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  let o = DEFS, g;
  // context row
  o += blk('ctx','x', R(16,18,96,36,'box') + T(64,41,'instruction','lbl2','middle') + R(118,18,96,36, v.prop === 'off' ? 'ghost' : 'box') + T(166,41, v.prop === 'off' ? 'proprio off' : `proprio ${ad}-D`,'lbl2','middle'));
  o += blk('ctx','x', R(238,18,90,36,'box') + T(283,41,'umT5 · MLP','lbl2','middle'));
  o += blk('ctx','x', R(348,18,126,36,'box') + T(411,41,'text + proprio tok','lbl2','middle'));
  o += blk('ctx','x', R(494,18,436,36,'box') + T(712,41,'Cross-attention context, read in every block of both experts','lbl2','middle'));
  o += W(214,36,236,36,'x',0) + W(328,36,346,36,'x',0) + W(474,36,492,36,'x',0);
  o += [539,709,882].map(x => `<path d="M${x} 56V64" class="tick"/>`).join('');
  o += T(539,78,'layers 0–6','lbl','middle') + T(539,94,'own stream only','sub','middle');
  o += T(709,78,'layers 7–22','lbl','middle') + T(709,94,'joint attention','sub','middle');
  o += T(882,78,'layers 23–29','lbl','middle') + T(882,94,'own stream only','sub','middle');
  // inputs
  g = R(38,106,60,72,'box',3,'opacity:.45') + R(31,113,60,72,'box',3,'opacity:.7') + cam(24,120);
  g += T(108,132,'3 cameras','lbl') + T(108,150,'T-shape 384×320') + T(108,166,'9 frames') + T(108,182,'stride 4 · 1.6 s');
  o += blk('in_v','v', g);
  if (dn) {   // the same camera images, each alone, at 5 of the 9 frames → frozen DINOv3
    o += `<path d="M54 ${Y.v + 92}V${mid('d')}H236" class="wire w-d${trn ? ' flow' : ''}" marker-end="url(#ah-d)"/>`;
    o += blk('dino','d', T(64,mid('d') - 30,'each camera image alone') + T(64,mid('d') - 12,'frames 0, 2, 4, 6, 8')
      + R(238,Y.d,90,H.d,'box') + T(283,mid('d') - 14,'DINOv3','lbl','middle') + T(283,mid('d') + 4,'ViT-B/16','sub','middle') + T(283,mid('d') + 22,'frozen','sub','middle'));
  }
  g = '';
  if (!tch) { g = R(22,262,166,34,'ghost') + T(105,284,'touch off','sub','middle') + T(22,316,'touch','lbl'); }
  else if (v.enc === 'composite') {
    g = R(21,259,92,38,'box',2);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { const x = 22 + c * 18, y = 260 + r * 18; g += `<rect x="${x}" y="${y}" width="18" height="18" class="tk" style="fill:#fff"/>`; if (c < 2) g += `<circle cx="${x+9}" cy="${y+9}" r="${c ? 6 : 8}" fill="url(#blob)"/>`; }
    g += T(124,274,'row 1: left') + T(124,292,'row 2: right') + T(22,316,'10 fingertip pads','lbl') + T(22,334,'128² each, tiled 2×5');
  } else {
    for (let i = 0; i < 10; i++) { const x = 22 + i * 16 + (i > 4 ? 8 : 0); g += R(x,262,14,14,'tk',2,'fill:#fff'); if (i >= 3 && i <= 6) g += `<circle cx="${x+7}" cy="269" r="${i === 4 || i === 5 ? 7 : 5}" fill="url(#blob)"/>`; }
    g += T(61,294,'left hand','sub','middle') + T(149,294,'right hand','sub','middle') + T(22,316,'10 fingertip pads','lbl') + T(22,334,'240² → 64², one VAE pass each');
  }
  o += low(blk('in_t','t', g, !tch));
  g = ''; for (let i = 0; i < 32; i++) { const h = 6 + rnd() * 24; g += `<rect x="${(22 + i * 5.1).toFixed(1)}" y="${(418 - h / 2).toFixed(1)}" width="3.4" height="${h.toFixed(1)}" rx="1" style="fill:color-mix(in srgb,var(--act) 65%,#fff)"/>`; }
  o += low(blk('in_a','a', g + T(22,452,'noisy action chunk','lbl') + T(22,468, U(v) ? '32 × 56-D slots, Δ' : '32 × 54-D joint Δ')));
  // encoders: one VAE box over the RGB and touch rows; with the DINO lane between them, one box per row
  const vae = (top, bot, sub2) => { const c = (top + bot) / 2; return R(238,top,90,bot - top,'box') + T(283,c - 14,'Wan2.2','lbl','middle') + T(283,c + 4,'VAE','lbl','middle') + T(283,c + 22,'frozen','sub','middle') + (sub2 ? T(283,c + 38,sub2,'sub','middle') : ''); };
  if (dn) o += blk('vae','x', vae(Y.v, Y.v + H.v) + (tch ? vae(Y.t, Y.t + H.t, 'same weights') : ''));
  else o += blk('vae','x', vae(Y.v, tch ? Y.t + H.t : Y.v + H.v, tch ? 'shared' : ''));
  o += low(blk('inproj','a', R(238,404,90,56,'box') + T(283,428,'in-proj','lbl','middle') + T(283,446,`${ad} → 1024`,'sub','middle')));
  // tokens: now, +0.8 s, +1.6 s, all inside x 348–474
  const toks = (k, sk, tpf, id) => {
    const h = Math.round(tpf * .35), top = mid(k) - 6 - h / 2; let q = T(348, top - 7, `${tpf} tok / frame`);
    ['now','+0.8 s','+1.6 s'].forEach((lab, i) => { const x = 348 + i * 45, f = i > 0; q += `<rect x="${x}" y="${top}" width="36" height="${h}" rx="2" class="tk${f && dep ? ' gone' : ''}" style="fill:url(#${f ? 'hatch' : 'grid'}-${sk})"/>` + T(x + 18, top + h + 15, lab, 'sub', 'middle'); });
    if (id === 'tok_t' && v.emb) q += R(348, top + h + 22, 126, 20, 'box', 4) + T(411, top + h + 36, '+ type & cell emb', 'sub', 'middle');
    return blk(id, sk, q);
  };
  o += toks('v','v',120,'tok_v');
  if (dn) {   // DINO: now + 4 future frames, every 0.4 s
    const h = 51, top = mid('d') - 6 - h / 2;
    o += blk('tok_d','d', T(348,top - 7,'147 tok / frame') + frames(top,h,5,21,26.25,'d',dep) + T(358.5,top + h + 15,'now','sub','middle') + T(424,top + h + 15,'+0.4 … +1.6 s','sub','middle'));
  }
  o += tch ? toks('t','t',v.tpf,'tok_t') : low(blk('tok_t','t', R(348,284,126,30,'ghost') + T(411,304,'no touch','sub','middle'), 1));
  g = ''; for (let i = 0; i < 32; i++) g += `<rect x="${(348 + i * 3.94).toFixed(2)}" y="412" width="2.9" height="34" style="fill:url(#hatch-a)"/>`;
  o += low(blk('tok_a','a', g + T(348,464,'32 tok, noised')));
  // backbone
  o += blk('joint','x', R(600,100,218,382 + sh,'jbg',10));
  const lane = (k, sk, name, on, mtext) => {
    const m = mid(k), tg = k === 'a' ? '' : tagOf(k, v);
    if (!on) return R(494,Y[k],90,H[k],'ghost') + R(606,Y[k],206,H[k],'ghost') + R(834,Y[k],96,H[k],'ghost') + T(709,m + 5,'no touch stream','sub','middle');
    return blk('outer', sk, R(494,Y[k],90,H[k],'box') + T(539,m - 6,name,'lbl','middle') + T(539,m + 12,'self-attn','sub','middle') + (tg ? T(539,Y[k] + H[k] - 12,tg,'tag','middle') : ''))
      + blk('joint', sk, R(606,Y[k],206,H[k],'strip') + T(709,m + 5,mtext,'sub','middle'))
      + blk('outer', sk, R(834,Y[k],96,H[k],'box') + T(882,m + (tg ? -4 : 5),name,'lbl','middle') + (tg ? T(882,Y[k] + H[k] - 12,tg,'tag','middle') : ''));
  };
  const lt = dep ? 'prefilled once' : 'now + future';
  o += lane('v','v', dn ? 'RGB' : 'vision',1, lt);
  if (dn) o += lane('d','d','DINO',1, lt);
  o += lane('t','t','touch',tch, lt);
  o += lane('a','a','action',1, dep ? '10 flow steps' : 'flow matching');
  [['v',trn],['d',trn],['t',trn],['a',true]].forEach(([k, f]) => { if ((k === 't' && !tch) || (k === 'd' && !dn)) return; const m = mid(k);
    o += (k === 'd' ? '' : W(214,m,236,m,k,f)) + W(328,m,346,m,k,f) + W(474,m,492,m,k,f) + W(584,m,604,m,k,f) + W(812,m,832,m,k,f) + W(930,m,950,m,k,f); });
  // reads between lanes in layers 7–22 (arrows point from the tokens read to the readers)
  const gapText = (x, y, a, b) => T(x,y,a,'lbl2') + T(x,y + 16,b);
  const rope = v.rope === 'pair' ? 'time-only RoPE' : 'shared RoPE cells';
  if (dn) {   // RGB ⇄ DINO in the first gap, DINO ⇄ touch in the second; RGB ⇄ touch arrows pass over the DINO lane
    const g1 = Y.v + H.v, g2 = Y.d + H.d;
    o += W(646,Y.d - 2,646,g1 + 4,'d',trn) + W(660,g1 + 2,660,Y.d - 4,'v',trn) + gapText(674,g1 + 19,'RGB ⇄ DINO','full 3-D RoPE');
    if (tch) o += `<path d="M614 ${Y.t - 2}V${g1 + 4}M628 ${g1 + 2}V${Y.t - 4}" class="halo"/>` + W(614,Y.t - 2,614,g1 + 4,'t',trn) + W(628,g1 + 2,628,Y.t - 4,'v',trn)
      + W(646,Y.t - 2,646,g2 + 4,'t',trn) + W(660,g2 + 2,660,Y.t - 4,'d',trn) + gapText(674,g2 + 19,'vision ⇄ touch',rope);
  } else if (tch) {
    o += v.vra ? W(616,Y.t - 2,616,Y.v + H.v + 4,'t',trn) : `<path d="M616 ${Y.t - 2}V${Y.v + H.v + 4}" class="blocked"/><path d="M610 223l12 12M622 223l-12 12" style="stroke:var(--tac);stroke-width:2.4"/>`;
    o += W(638,Y.v + H.v + 2,638,Y.t - 4,'v',trn);
    o += v.vra ? gapText(652,225,'vision ⇄ touch',rope) : gapText(652,225,'blocked: vision','never reads touch');
  }
  // the action reads every stream's now-tokens (and their futures when the j flags allow)
  const ax = dn ? {v:784, d:797, t:810} : {v:790, t:804};
  o += `<path d="M${ax.v} ${Y.v + H.v + 2}V${Y.a - 4}" class="halo"/>` + W(ax.v,Y.v + H.v + 2,ax.v,Y.a - 4,'v',true);
  if (dn) o += `<path d="M${ax.d} ${Y.d + H.d + 2}V${Y.a - 4}" class="halo"/>` + W(ax.d,Y.d + H.d + 2,ax.d,Y.a - 4,'d',true);
  if (tch) o += W(ax.t,Y.t + H.t + 2,ax.t,Y.a - 4,'t',true);
  const fut = [jv && 'vision', jp && 'touch'].filter(Boolean);   // with DINO, 'vision' is RGB and DINO (j_d = j_v)
  o += low(T(612,372, v.hist ? 'action reads now + cache' : 'action reads now-tokens','lbl2')
    + T(612,388, dep ? 'from the prefill' : fut.length ? '+ future ' + fut.join(' & ') : 'only (deploy regime)'));
  // experts; colour bars show which token groups run through an expert's weights
  const ey = 500 + sh, bars = (x, cs) => cs.map((c, i) => `<rect x="${x}" y="${ey + 10 + i * 30 / cs.length}" width="8" height="${30 / cs.length}" style="fill:var(--${c})"/>`).join('');
  const vcs = dn ? ['vis','dino'] : ['vis'];
  if (SEP(v)) {   // touch has its own expert: two boxes
    o += blk('exp_v','v', R(494,ey,134,50,'box') + bars(504,vcs) + T(518,ey + 21,'Video expert','lbl') + T(518,ey + 39, dn ? 'RGB + DINO' : 'vision'));
    o += blk('exp_t','t', R(634,ey,130,50,'box') + bars(644,['tac']) + T(658,ey + 21,'Touch expert','lbl') + T(658,ey + 39,INIT[v.texp] || ''));
  } else o += blk('exp_v','v', R(494,ey,270,50,'box') + bars(504, tch ? vcs.concat('tac') : vcs)
    + T(522,ey + 21,'Video expert · Wan2.2-TI2V-5B','lbl') + T(522,ey + 39,'d 3072 · ' + ads(v)));
  o += blk('exp_a','a', R(774,ey,156,50,'box') + bars(784,['act']) + T(800,ey + 21,'Action expert','lbl') + T(800,ey + 39,'ActionDiT · d 1024'));
  // outputs
  o += blk('out_v','v', R(952,Y.v + 14,152,72,'box') + T(966,Y.v + 38,'future video','lbl') + T(966,Y.v + 56,'video head') + T(966,Y.v + 72, dep ? 'not generated' : 'flow loss, always'), dep);
  if (dn) o += blk('out_d','d', R(952,Y.d + 14,152,72,'box') + T(966,Y.d + 38,'future DINO','lbl') + T(966,Y.d + 56,'DINO head (x0)') + T(966,Y.d + 72, dep ? 'not generated' : 'loss, always'), dep);
  o += blk('out_t','t', R(952,Y.t + 14,152,72, tch ? 'box' : 'ghost') + T(966,Y.t + 38,'future touch','lbl') + T(966,Y.t + 56, tch ? 'pt_head' : 'touch off') + T(966,Y.t + 72, tch ? (dep ? 'not generated' : 'flow loss, always') : ''), dep || !tch);
  o += blk('out_a','a', R(952,Y.a + 6,152,64,'box') + T(966,Y.a + 30,'action chunk','lbl') + T(966,Y.a + 48,`32 × ${ad} · run 16`) + T(966,Y.a + 64, dep ? '0.8 s, then re-query' : 'flow loss'));
  // KV cache across calls: a store beside the sequence, read only by the action (never with DINO, so sh = 0 here)
  fig.setAttribute('viewBox', `0 0 1120 ${(v.hist ? 704 : 566) + sh}`);
  if (v.hist) {
    g = R(238,584,692,112,'jbg',10) + T(254,606,'KV cache across calls','lbl') + T(254,624,'not in the sequence:') + T(254,640,'no noise, no loss')
      + T(254,656,'K,V of past now-tokens,') + T(254,672,'layers 7–22 only') + T(254,688, dep ? 'kept from earlier calls' : 'from the loader’s past');
    const entry = (x, lab, sub, now) => {
      let q = R(x,594,128,94,'box',6, now ? 'stroke-dasharray:4 3' : '') + T(x + 64,612,lab,'lbl2','middle');
      q += `<rect x="${x+12}" y="622" width="${tch ? 70 : 104}" height="22" rx="2" class="tk" style="fill:url(#grid-v)${now ? ';opacity:.45' : ''}"/>`;
      if (tch) q += `<rect x="${x+88}" y="622" width="28" height="22" rx="2" class="tk" style="fill:url(#grid-t)${now ? ';opacity:.45' : ''}"/>`;
      return q + T(x + 64,662,sub,'sub','middle') + T(x + 64,678, tch ? '120 vis + 40 tac' : '120 vis','sub','middle');
    };
    g += entry(470,'t−2 · 1.6 s ago','RoPE time −2') + entry(612,'t−1 · 0.8 s ago','RoPE time −1') + entry(770,'t · this call','kept for 2 calls',1);
    g += `<path d="M742 640H766" class="wire w-x" marker-end="url(#ah-x)"/>`;
    o += blk('cache','x', g);
    o += `<path d="M769 586V${Y.a + H.a + 4}" class="halo"/>` + W(769,586,769,Y.a + H.a + 4,'x',true)
      + T(872,574,'read by the action only','sub','middle');
  }
  // badges from settings and configs in configs/
  for (const [b, list] of Object.entries(marks())) {
    let [x, y] = b === 'exp_v' && SEP(v) ? [628, 500] : ANCHOR[b];
    if (LOW.includes(b)) y += sh;
    for (const m of list) {
      if (!m.tag) continue;
      const w = Math.round(String(m.tag).length * 7.2 + 16);
      x -= w;
      o += blk(b, 'e', R(x, y - 10, w, 20, 'badge', 10) + T(x + w / 2, y + 4, m.tag, 'btxt', 'middle'));
      x -= 4;
    }
  }
  fig.innerHTML = o;
}

/* ── Results ───────────────────────────────────────────────────────────── */
const sum = a => a.reduce((p, q) => p + q, 0);
const N = () => STUDY.episodes * STUDY.tasks.length;
const pct = a => (100 * sum(a) / N()).toFixed(1);
const has = r => r && Array.isArray(r.sr);
const lscr = x => x == null ? '—' : x.toFixed(3).replace(/^0/, '');
const envName = e => (STUDY.evals[e] && STUDY.evals[e].label) || e || '';
function resultLine(c) {
  const r = c.results || {}, used = new Set();
  let h = `<b>${esc(c.name)}</b>: `;
  if (has(r)) { h += `${sum(r.sr)} / ${N()} successes (${pct(r.sr)}%)${r.lscr != null ? `, mean LSCR ${lscr(r.lscr)}` : ''}, per task (${STUDY.tasks.join(' · ')}) ${r.sr.join(' · ')}${r.env ? `, ${esc(envName(r.env))}` : ''}.`; used.add(r.env); }
  else h += r.text ? esc(r.text) + (/[.!?]$/.test(r.text) ? '' : '.') : 'no results yet.';
  if (c.note) h += ' ' + esc(c.note);
  const k = c.control && byId(c.control);
  if (k && has(k.results)) { h += ` Matched control ${esc(k.name)}: ${sum(k.results.sr)} / ${N()}${k.results.env !== r.env ? `, ${esc(envName(k.results.env))}` : ''}.`; used.add(k.results.env); }
  for (const ref of STUDY.refs) if (has(ref)) { h += ` ${esc(ref.name)}: ${sum(ref.sr)} / ${N()}${ref.env ? `, ${esc(envName(ref.env))}` : ''}.`; used.add(ref.env); }
  const notes = [...used].filter(e => STUDY.evals[e]).map(e => `${STUDY.evals[e].label}: ${STUDY.evals[e].text}`);
  return h + (notes.length ? `<small>${notes.map(esc).join('<br>')}</small>` : '');
}

/* ── Controls, details, mask, table ────────────────────────────────────── */
function controls() {
  const m = match(), v = cur();
  $('pre').innerHTML = CONFIGS.map(c => `<button type="button" data-p="${esc(c.id)}" aria-pressed="${!!m && m.id === c.id}">${esc(c.name)}${c.ours ? ' (ours)' : ''}</button>`).join('');
  const groups = [...new Set(SETTINGS.map(s => s.group))];
  $('set').innerHTML = groups.map(gn => `<div class="sg"><h3>${esc(gn)}</h3>` + SETTINGS.filter(s => s.group === gn).map(s => {
    const dis = off(s, st);
    return `<div class="row${dis ? ' dim' : ''}"><span>${esc(s.label)}</span><div class="bt">` + s.options.map((o, i) =>
      `<button type="button" data-k="${esc(s.key)}" data-i="${i}" aria-pressed="${!dis && st[s.key] === o.value}"${dis || (o.disabledWhen && o.disabledWhen(st)) ? ' disabled' : ''}${o.title ? ` title="${esc(o.title)}"` : ''}>${esc(o.label)}</button>`).join('') + '</div></div>';
  }).join('') + '</div>').join('');
  $('res').innerHTML = m ? resultLine(m) : 'No config uses this combination of settings.';
  const caps = SETTINGS.filter(s => !off(s, st)).map(s => opt(s, st[s.key])).filter(o => o && o.caption).map(o => ' ' + esc(o.caption)).join('');
  $('cap').innerHTML = (st.mode === 'train'
    ? `<b>Training.</b> Every sample draws ${v.touch && v.jtie ? `j_v from Bernoulli(0.5) and sets j_p${DN(v) ? ' and j_d' : ''} = j_v` : (v.touch ? 'j_v and j_p' : 'j_v') + ' from Bernoulli(0.5)' + (DN(v) ? ', with j_d = j_v' : '')}; the j buttons pick one draw. Future video${DN(v) ? ', DINO' : ''}${v.touch ? ' and touch' : ''} latents are always noised and denoised (flow matching, shift 6; actions shift 1). The flags only decide whether the action tokens may also read those future tokens. j_v = j_p = 0 is the deploy regime: ${v.touch && !v.jtie ? '25%' : '50%'} of samples.`
    : `<b>Deploy (action-only).</b> The current frame from each camera${DN(v) ? ' (VAE latents and DINO features)' : ''}${v.touch ? ' and touch pad' : ''} is encoded once and prefilled into a KV cache. The action expert then runs 10 flow steps on a 32-step chunk, reading that cache in layers 7–22. The first 16 actions (0.8 s at 20 Hz) run before the next query. No future video or touch is generated.`
      + (v.hist ? ` The keys and values of the last ${v.hist} calls’ current frames stay in the cache between calls (cleared when an episode resets), so the action also reads 0.8 s and 1.6 s back; at the first call the current frame fills those slots.` : '')) + caps;
}
function details() {
  const d = DET[st.sel](cur()), rows = (d.rows || []).slice();
  for (const m of marks()[st.sel] || []) { if (m.rows && m.rows.length) rows.push(...m.rows); else if (m.src) rows.push(m.src); }
  $('det').innerHTML = `<h2><span class="kind s-${d.s}"></span>${esc(d.t)}</h2>` + (d.p ? `<p>${esc(d.p)}</p>` : '') + (rows.length ? `<dl>${rows.map(r => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>` : '');
}
const ROWS = [['pv','vision','cached past','v'],['fv','vision','now','v'],['rv','vision','future','v'],['fd','DINO','now','d'],['rd','DINO','future','d'],
  ['pt','touch','cached past','t'],['ft','touch','now','t'],['rt','touch','future','t'],['a','action','','a']];
const sl = x => x === 'a' ? 'a' : x[1];
const past = x => x === 'pv' || x === 'pt';
function can(r, c) {
  const dep = st.mode === 'deploy', jv = !dep && st.jv, jp = !dep && jpOf(st) && st.touch, vra = st.vra || !st.touch;
  if (st.band === 'outer') { if (sl(r) !== sl(c) || past(r) !== past(c)) return 0; if ((r === 'fv' && c === 'rv') || (r === 'fd' && c === 'rd') || (r === 'ft' && c === 'rt')) return 0; return 1; }
  // past frames (KV cache): each reads only its own frame; only the action reads them
  if (past(r)) return past(c) ? (r === 'pv' && c === 'pt' && !vra ? 'vc' : 1) : 0;
  if (past(c)) return r === 'a' ? 1 : 0;
  const xr = jv !== jp ? 'xor' : 1;
  // DINO (when on) is vision with j_d = j_v: DINO ↔ RGB never cut, DINO future ↔ touch future cut like RGB's
  const M = {fv:{fv:1,rv:0,fd:1,rd:0,ft:vra?1:'vc',rt:0,a:0}, rv:{fv:1,rv:1,fd:1,rd:1,ft:vra?1:'vc',rt:vra?xr:'vc',a:0},
    fd:{fv:1,rv:0,fd:1,rd:0,ft:1,rt:0,a:0}, rd:{fv:1,rv:1,fd:1,rd:1,ft:1,rt:xr,a:0},
    ft:{fv:1,rv:0,fd:1,rd:0,ft:1,rt:0,a:0}, rt:{fv:1,rv:xr,fd:1,rd:xr,ft:1,rt:1,a:0}, a:{fv:1,rv:jv?1:'j',fd:1,rd:jv?1:'j',ft:1,rt:jp?1:'j',a:1}};
  return M[r][c];
}
function mask() {
  const dep = st.mode === 'deploy', rows = ROWS.filter(r => (st.touch || r[3] !== 't') && (st.dino || r[3] !== 'd') && (!dep || r[2] !== 'future') && (st.hist || r[2] !== 'cached past'));
  $('mx').style.gridTemplateColumns = `max-content repeat(${rows.length},minmax(28px,44px))`;
  const nm = x => x[1] === 'vision' && st.dino ? 'RGB' : x[1];   // with DINO on, the vision rows are the RGB stream
  let h = '<div></div>' + rows.map(c => `<div class="ch s-${c[3]}"><i></i>${nm(c)}<br>${c[2] || '&nbsp;'}</div>`).join('');
  for (const r of rows) h += `<div class="rh s-${r[3]}"><i></i>${nm(r)} ${r[2]}</div>` + rows.map(c => { const k = can(r[0], c[0]); return `<div class="c s-${r[3]} ${k === 1 ? 'on' : k === 0 ? '' : k}" aria-label="${nm(r)} ${r[2]} reads ${nm(c)} ${c[2]}: ${k === 1 ? 'yes' : k === 0 ? 'no' : k === 'j' ? 'only if flag' : k === 'xor' ? 'cut' : 'blocked'}">${k === 'vc' ? '×' : ''}</div>`; }).join('');
  $('mx').innerHTML = h;
  $('b-joint').setAttribute('aria-pressed', st.band === 'joint'); $('b-outer').setAttribute('aria-pressed', st.band === 'outer');
  let m = st.band === 'outer' ? 'Outer layers: each stream reads only itself, and now-tokens never read future tokens.'
    : dep ? 'Deploy, layers 7–22: j_v = j_p = 0, so only now-tokens exist. They read each other, and the action reads them and itself. Nothing reads the action tokens.'
    : 'Layers 7–22: now-tokens read only now-tokens, future tokens read everything except actions, and nothing reads the action tokens.';
  if (st.band === 'joint' && !dep && st.touch && st.jv !== jpOf(st)) m += ' Because j_v ≠ j_p, future vision and future touch cannot read each other in this sample.';
  if (st.band === 'joint' && st.touch && !st.vra) m += ' Vision tokens never read touch tokens.';
  if (st.hist) m += ' Past rows stand for the cached frames of earlier calls: each reads only its own frame (one block per frame), and only the action reads them.';
  if (st.band === 'joint' && st.dino) m += ' DINO rows follow the RGB rows, with j_d = j_v.';
  if (st.mforce === 'drop50' || MF(st) || st.vforce === 'on') m += ' Missing or hidden tokens (forcing) are cut from rows and columns per sample; this grid shows a sample with everything present.';
  $('mcap').textContent = m;
}
function table() {
  const m = match();
  const rows = SETTINGS.filter(s => s.preset).map(s => [s.label, c => { const P = presetState(c); return off(s, P) ? '—' : (opt(s, P[s.key]) || {}).label; }]);
  rows.push([`Successes / ${N()}`, c => has(c.results) ? sum(c.results.sr) : (c.results && c.results.text) || '—', 1],
    [`Per task (${STUDY.tasks.join(' · ')})`, c => has(c.results) ? c.results.sr.join(' · ') : '—', 1],
    ['Mean LSCR', c => has(c.results) ? lscr(c.results.lscr) : '—', 1],
    ['Evaluation', c => has(c.results) ? envName(c.results.env) : '—'],
    ['Config file', c => c.cfg || '—', 0, 1]);
  if (CONFIGS.some(c => c.author)) rows.push(['Added by', c => c.author || '—']);
  $('tab').innerHTML = `<thead><tr><th></th>${CONFIGS.map(c => `<th class="${m && c.id === m.id ? 'cur' : ''}"><button type="button" data-p="${esc(c.id)}" aria-pressed="${!!m && c.id === m.id}">${esc(c.name)}${c.ours ? ' (ours)' : ''}</button></th>`).join('')}</tr></thead><tbody>`
    + rows.map(([k, f, n, code]) => `<tr><th scope="row">${esc(k)}</th>${CONFIGS.map(c => `<td class="${n ? 'n ' : ''}${m && c.id === m.id ? 'cur' : ''}">${code ? `<code>${esc(f(c))}</code>` : esc(f(c))}</td>`).join('')}</tr>`).join('') + '</tbody>';
}
function problems() {
  const el = $('err'); if (!el) return;
  el.hidden = !PROBLEMS.length;
  el.innerHTML = PROBLEMS.length ? `<b>Problems in configs/ (the page skips what it cannot use):</b><ul>${PROBLEMS.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : '';
}

function render(keep) {
  const a = document.activeElement, fid = keep && a && a.closest && a.closest('#fig .blk') ? a.dataset.id : null;
  const bk = a && a.dataset ? (a.dataset.k ? `[data-k="${a.dataset.k}"][data-i="${a.dataset.i}"]` : a.dataset.p && a.closest('#pre') ? `#pre [data-p="${a.dataset.p}"]` : null) : null;
  controls(); draw(); details(); mask(); table();
  if (fid) { const el = fig.querySelector(`[data-id="${fid}"]`); if (el) el.focus(); }
  else if (bk) { const el = document.querySelector(bk); if (el && !el.disabled) el.focus(); }
  const m = match(), h = '#' + (m ? m.id.replace(/_/g, '-') : 'custom');
  if (location.hash !== h) location.replace(h);
}
const fromHash = () => location.hash.slice(1).replace(/-/g, '_');

function validate() {
  const ok = [], ids = new Set();
  for (const c of CONFIGS) {
    const w = c.file;
    if (typeof c.id !== 'string' || !/^[A-Za-z0-9_]+$/.test(c.id)) { problem(`${w}: a config needs an id made of letters, digits and _`); continue; }
    if (ids.has(c.id)) { problem(`${w}: config id "${c.id}" is already used`); continue; }
    ids.add(c.id); c.name = c.name || c.id; c.settings = Object.assign({}, c.settings);
    for (const [k, val] of Object.entries(c.settings)) {
      const s = SBY[k];
      if (!s) { problem(`${w}: config "${c.id}" sets unknown setting "${k}"`); delete c.settings[k]; }
      else if (!s.preset) { problem(`${w}: config "${c.id}": "${k}" is a view setting, not part of a config`); delete c.settings[k]; }
      else if (!opt(s, val)) { problem(`${w}: config "${c.id}": ${k} = ${JSON.stringify(val)} is not one of ${s.options.map(o => JSON.stringify(o.value)).join(', ')}`); delete c.settings[k]; }
    }
    checkMarks(c.marks, `${w}: config "${c.id}"`);
    if (c.results) {
      c.results = Object.assign({}, c.results);
      if (c.results.sr != null && (!Array.isArray(c.results.sr) || c.results.sr.length !== STUDY.tasks.length || !c.results.sr.every(Number.isFinite))) { problem(`${w}: config "${c.id}": results.sr needs one number per task (${STUDY.tasks.join(', ')})`); delete c.results.sr; }
      if (c.results.env && !STUDY.evals[c.results.env]) problem(`${w}: config "${c.id}": results.env "${c.results.env}" is not defined in configs/index.js`);
    }
    ok.push(c);
  }
  CONFIGS.splice(0, CONFIGS.length, ...ok);
  for (const c of CONFIGS) if (c.control && !ids.has(c.control)) problem(`${c.file}: config "${c.id}": control "${c.control}" is not a config id`);
  for (const c of CONFIGS) {   // a config whose settings equal an earlier one's can never be selected
    for (const s of SETTINGS) st[s.key] = s.default;
    loadPreset(c);
    const m = match();
    if (m && m !== c) problem(`${c.file}: config "${c.id}" has the same settings as "${m.id}", so its button can never be selected; add a setting that tells them apart`);
  }
}

function start() {
  fig = $('fig');
  validate();
  for (const s of SETTINGS) st[s.key] = s.default;
  const init = byId(fromHash()) || CONFIGS.find(c => c.ours);
  if (init) loadPreset(init); else normalize();
  if ($('about')) $('about').textContent = STUDY.about || '';
  problems();
  const choose = id => { st.sel = id; if (id === 'outer' || id === 'joint') st.band = id; render(true); };
  document.addEventListener('click', e => {
    const p = e.target.closest('button[data-p]'); if (p) { const c = byId(p.dataset.p); if (c) { loadPreset(c); render(); } return; }
    const k = e.target.closest('button[data-k]'); if (k && !k.disabled) { st[k.dataset.k] = SBY[k.dataset.k].options[+k.dataset.i].value; normalize(); render(); return; }
    const b = e.target.closest('button[data-b]'); if (b) { st.band = b.dataset.b; st.sel = b.dataset.b; render(); return; }
    const g = e.target.closest('#fig .blk'); if (g) choose(g.dataset.id);
  });
  fig.addEventListener('keydown', e => { const g = e.target.closest('.blk'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(g.dataset.id); } });
  window.addEventListener('hashchange', () => { const c = byId(fromHash()), m = match(); if (c && (!m || m.id !== c.id)) { loadPreset(c); render(); } });
  render();
}
})();

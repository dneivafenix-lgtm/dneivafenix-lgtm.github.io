// Verificações sem browser: ficheiros que a app pede existem, traduções completas, versão da cache.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execSync } = require('child_process');
const { ROOT, ok } = require('./lib');

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const exists = f => fs.existsSync(path.join(ROOT, f));
const load = (...files) => { const ctx = { window: {} }; vm.createContext(ctx); files.forEach(f => vm.runInContext(read(f), ctx)); return ctx.window; };

module.exports = async () => {
  // Ficheiros guardados para usar sem rede (sw.js).
  const sw = read('sw.js');
  const files = JSON.parse(sw.match(/const FILES = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  const swMissing = files.filter(f => f !== './' && !exists(f));
  ok(!swMissing.length, `sw.js: os ${files.length} ficheiros da cache existem ${swMissing.join(' ')}`);
  const cache = sw.match(/const CACHE = '([^']+)'/)[1];
  ok(/^pn-diary-v\d+$/.test(cache), `sw.js: cache com nome certo (${cache})`);

  // Todos os <script> do index.html estão na cache.
  const scripts = [...read('index.html').matchAll(/<script src="([^"/][^"]*)"/g)].map(m => m[1]);
  const notCached = scripts.filter(s => !files.includes(s));
  ok(!notCached.length, `index.html: os ${scripts.length} scripts estão na cache ${notCached.join(' ')}`);

  // Fotos.
  const w = load('food-photos.js', 'serve-photos.js', 'recipe-photos.js');
  for (const [name, map] of [['alimentos', w.DiaryFoodPhotos], ['como servir', w.DiaryServePhotos], ['receitas', w.DiaryRecipePhotos]]) {
    const list = Object.values(map), miss = list.filter(f => !exists(f));
    ok(!miss.length, `fotos ${name}: ${list.length} ficheiros existem ${miss.slice(0, 5).join(' ')}`);
  }

  // Gravações da nuvem: cada frase fixa com gravação tem o seu .mp3.
  const nv = load('nuvem.js').DiaryNuvem;
  const texts = new Set();
  const walk = v => { if (typeof v === 'string') texts.add(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(nv.PHRASES);
  [3, 7, 14, 21, 30].forEach(n => texts.add(nv.PHRASES.streak(n)));
  texts.add(nv.PHRASES.newFoods(1));
  const clips = [...texts].map(nv.clip).filter(Boolean);
  // Rever por escuta antes de voltar a admitir uma destas gravações, incluindo
  // as sequências pedidas por ID (respiração e primeira prova).
  const pendingVoice = ['anxious-1', 'breath-intro', 'breath-inn', 'breath-out', 'chat-night-1', 'chat-thanks-1',
    'cozinha-1', 'duvida-saude', 'fim-dia-2', 'humor-1', 'proud-3', 'tired-3', 'vitoria-1', 'vitoria-2',
    'daily-4', 'daily-10', 'new-foods-1', 'proud-1'];
  ok(pendingVoice.every(id => !nv.canPlay(id) && !clips.includes(id)), 'Zara · as 18 gravações em revisão ficam fora da reprodução');
  ok(nv.canPlay('voice-sample') && !nv.canPlay('desconhecida') && !nv.canPlay('resumo.pt') &&
    !Object.keys(nv.todo).some(nv.canPlay), 'Zara · a amostra está disponível, sem leitura de ficheiros desconhecidos ou do resumo inteiro');
  const sound = fs.readFileSync(path.join(ROOT, 'audio/nuvem/resumo.pt.mp3'));
  ok(require('node:crypto').createHash('sha256').update(sound).digest('hex') ===
    'fca2f511f241a8c019826bdbeaf632f268b276c6aff46bfcea514023c4aee08a', 'Zara · MP3 do resumo revisto com «Hoje» em PT-PT');
  const noAudio = clips.filter(c => !exists(`audio/nuvem/${c}.mp3`));
  ok(clips.length > 100 && !noAudio.length, `nuvem: ${clips.length} frases com gravação, todas com .mp3 ${noAudio.join(' ')}`);

  // Ritmo da voz: cada gravação tem o seu envelope em nuvem-env.js (feito por tests/nuvem-env.py).
  const env = load('nuvem-env.js').DiaryNuvemEnv;
  const noEnv = clips.filter(c => !/^\d+$/.test(env.clips[c] || ''));
  ok(!noEnv.length, `nuvem: cada gravação tem o ritmo da voz em nuvem-env.js (correr python3 tests/nuvem-env.py) ${noEnv.join(' ')}`);

  // Frases à espera de gravação: ficam sem voz (só balão) e, quando o .mp3 entrar, têm de sair da lista TODO do nuvem.js.
  const todo = Object.entries(nv.todo || {});
  const stale = todo.filter(([id]) => exists(`audio/nuvem/${id}.mp3`)).map(([id]) => id);
  ok(todo.every(([, text]) => texts.has(text) && nv.clip(text) === null) && !stale.length, `nuvem: ${todo.length} frases novas à espera de gravação, sem voz até lá ${stale.join(' ')}`);

  // Clipes animados e caras da nuvem.
  const app = read('app.js');
  const anim = [...app.matchAll(/const NV_(?:BASE|MORE) = \{([^}]*)\}/g)].flatMap(m => [...m[1].matchAll(/(\w+):/g)].map(x => x[1]));
  const noAnim = anim.filter(n => !exists(`img/nuvem-anim/${n}.webp`));
  ok(anim.length >= 20 && !noAnim.length, `nuvem: ${anim.length} clipes animados existem ${noAnim.join(' ')}`);
  const faces = ['nuvem', 'nuvem-open', 'nuvem-happy', 'nuvem-listen', 'nuvem-talk', 'nuvem-care'].filter(f => !exists(`img/${f}.webp`));
  ok(!faces.length, `nuvem: corpo e caras existem ${faces.join(' ')}`);

  // Traduções: en/es/fr têm todas as chaves do pt (a nuvem só fala português, por isso as chaves «nv…» ficam de fora).
  const I = load('i18n.js').DiaryI18n;
  for (const l of ['en', 'es', 'fr']) {
    const miss = Object.keys(I.pt).filter(k => !(k in I[l]) && !k.startsWith('nv'));
    ok(!miss.length, `traduções ${l}: sem chaves em falta ${miss.slice(0, 8).join(' ')}`);
  }

  // Regra da casa: se mudaram ficheiros servidos em relação ao main, a versão da cache tem de subir.
  try {
    const changed = execSync('git diff --name-only origin/main...HEAD', { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').filter(f => f && !/^(tests|docs|\.claude|\.github)\/|\.md$/.test(f));
    if (changed.length) {
      const before = execSync('git show origin/main:sw.js', { cwd: ROOT, encoding: 'utf8' }).match(/const CACHE = '([^']+)'/)[1];
      ok(before !== cache, `cache subiu (${before} → ${cache}) porque mudaram ${changed.length} ficheiros servidos`);
    } else ok(true, 'nenhum ficheiro servido mudou em relação ao main');
  } catch { console.log('  · sem git ou sem origin/main: não verifiquei a versão da cache'); }
};

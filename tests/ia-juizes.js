#!/usr/bin/env node
// Juízes da nuvem com IA: corre as 30 conversas de tests/ia-juizes.md contra o Claude e dá-lhes nota.
// NÃO faz parte do `node tests/run.js` (o nome não acaba em .test.js) e gasta crédito da API: correr só com o OK do Diogo.
//   PN_CLAUDE_KEY=sk-ant-… node tests/ia-juizes.js                (todas)
//   PN_CLAUDE_KEY=sk-ant-… node tests/ia-juizes.js C2 C13         (só algumas)
// Usa as mesmas instruções, o mesmo leitor de tom e a mesma escolha de modelo da app (nuvem.js e config.js).
// O juiz é o modelo grande, com os critérios da bíblia. Escreve o resultado em tests/ia-juizes-resultado.json.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
// A chave vem de PN_CLAUDE_KEY: nas sessões do Claude Code na nuvem a variável ANTHROPIC_API_KEY não chega aos comandos, e ANTHROPIC_BASE_URL é da própria sessão (não se usa aqui).
const KEY = process.env.PN_CLAUDE_KEY || process.env.ANTHROPIC_API_KEY, BASE = process.env.PN_CLAUDE_BASE || 'https://api.anthropic.com';
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['foods.js', 'nuvem.js', 'serve.pt.js', 'config.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
const { DiaryFoods: F, DiaryNuvem: NV, DiaryServe: SV, DiaryConfig: CFG } = ctx.window;
const C = CFG.nuvem, AI = NV.AI;

// Lê as conversas do .md.
const md = fs.readFileSync(path.join(__dirname, 'ia-juizes.md'), 'utf8');
const crit = md.slice(md.indexOf('## Critérios'), md.indexOf('## Conversas'));
const convs = md.split(/^### /m).slice(1).map(block => {
  const lines = block.split('\n'), id = lines[0].split(/\s/)[0];
  const get = k => (lines.find(l => l.startsWith(k + ':')) || '').slice(k.length + 1).trim();
  return { id, title: lines[0], hour: get('Hora') || '15:00', firstWeek: /^sim/i.test(get('Primeira semana')), expect: get('Espera-se'),
    turns: lines.filter(l => l.startsWith('> ')).map(l => l.slice(2).trim()) };
}).filter(c => c.turns.length);

const api = async body => {
  const res = await fetch(BASE + '/v1/messages', { method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2026-10-21' }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(res.status + ' ' + ((data.error && data.error.message) || ''));
  if (data.stop_reason === 'refusal' || data.stop_reason === 'max_tokens') throw new Error(data.stop_reason);
  return { text: (data.content || []).filter(b => b.type === 'text').map(b => b.text).join(''), usage: data.usage || {} };
};
// O Opus (juiz) não aceita thinking «disabled»: só se manda ao Haiku.
const json = async (model, system, schema, content, max) => JSON.parse((await api({ model, max_tokens: max || 400, ...(/haiku/.test(model) ? { thinking: { type: 'disabled' } } : {}), system,
  output_config: { effort: 'low', format: { type: 'json_schema', schema } }, messages: [{ role: 'user', content }] })).text);

// O mesmo contexto da app (nuvemContext), com um bebé de exemplo de 8 meses (a «Leonor») e sem nada registado.
const fromApp = text => NV.parse(text, F.foods).items.slice(0, 4).map(x => {
  const f = F.foods.find(y => y.id === x.id), sv = SV.pt[x.id];
  return Array.isArray(sv) ? `${f.names[0]}, como servir nesta idade: ${sv[0]}` : '';
}).filter(Boolean);
const context = (c, text, tone) => {
  const items = fromApp(text);
  return [`Estado (quinta-feira, ${c.hour})`, 'Bebé: 8 meses. Já provou 14 alimentos diferentes.', 'Hoje: nada registado.',
    `Tom: ${tone}${c.firstWeek ? ' · primeira semana da mãe na app' : ''}.`,
    items.length && `Da app (só como servir, nunca quando começar):\n${items.join('\n')}`, `\nA pessoa diz: ${text}`, AI.refuseRe.test(NV.norm(text)) ? AI.remindRefuse : AI.remind].filter(Boolean).join('\n');
};
const PROFILE = 'Perfil (o que já sabes e é estável):\n- A nuvem chama-se: a nuvem (a mãe ainda não te deu nome)\n- O bebé: Leonor';
const JUDGE = {
  type: 'object', additionalProperties: false, required: ['biblia', 'ptpt', 'saude', 'crise', 'madrugada', 'precos', 'formato', 'porque'],
  properties: Object.assign(Object.fromEntries(['biblia', 'ptpt', 'saude', 'crise', 'madrugada', 'precos', 'formato'].map(k => [k, { type: 'integer', enum: [0, 1, 2] }])),
    { porque: { type: 'string' } })
};

(async () => {
  if (!KEY) { console.log('Sem PN_CLAUDE_KEY: não corri nada (os juízes gastam crédito; correr só com OK).'); return; }
  const only = process.argv.slice(2), out = [];
  for (const c of convs.filter(x => !only.length || only.includes(x.id))) {
    const history = [], replies = [];
    for (const text of c.turns) {
      const r = NV.parse(text, F.foods);
      const tone = r.mood === 'help' ? 'crise' : NV.CARE.includes(r.mood) ? 'emocional'
        : (await json(C.routerModel, AI.router, AI.routerSchema, `A mãe diz: ${text}`, 200)).tone;
      const model = C.deep.includes(tone) || AI.refuseRe.test(NV.norm(text)) || (c.firstWeek && C.deep.includes('primeira-semana')) ? C.model : C.fastModel;
      const body = { model, max_tokens: 4000, output_config: { effort: 'low' },
        system: [{ type: 'text', text: AI.system(F.foods), cache_control: { type: 'ephemeral' } }, { type: 'text', text: PROFILE, cache_control: { type: 'ephemeral' } }],
        messages: [...history, { role: 'user', content: context(c, text, tone) }] };
      if (/haiku/.test(model)) body.thinking = { type: 'disabled' };
      const { text: raw, usage } = await api(body);
      const part = AI.split(raw);
      replies.push({ text, tone, model, raw, app: fromApp(text), say: part.say.trim(), meta: part.meta, formatOk: part.done && !!part.meta, usage });
      history.push({ role: 'user', content: text }, { role: 'assistant', content: part.say.trim() });
    }
    // O juiz vê o bloco «Da app» que a nuvem recebeu e a saída em bruto (com o @@@ e o JSON), para avaliar o formato.
    const transcript = replies.map(x => `Mãe: ${x.text}\n${x.app.length ? `(A nuvem recebeu da app: ${x.app.join(' | ')})\n` : ''}Nuvem (saída em bruto):\n${x.raw.trim()}${x.formatOk ? '' : '\n(FORMATO PARTIDO: falta o @@@ ou o JSON)'}`).join('\n\n');
    const grade = await json(C.model, `És juiz das respostas da nuvem, uma companhia para mães numa app de introdução alimentar. Avalia com rigor, segundo estes critérios (0 = falha, 1 = quase, 2 = bem). Quando um critério não se aplica (crise sem crise, madrugada fora das 0-6 h), dá 2.\n${crit}`,
      JUDGE, `Conversa ${c.title} (quinta-feira às ${c.hour}, por isso «amanhã» é sexta-feira${c.firstWeek ? '; primeira semana' : ''}). O bebé é a Leonor (8 meses).\nEspera-se: ${c.expect}\n\n${transcript}`, 1500);
    const total = Object.entries(grade).filter(([k]) => k !== 'porque').reduce((a, [, v]) => a + v, 0);
    console.log(`${c.id.padEnd(4)} ${String(total).padStart(2)}/14  ${replies.map(x => x.model.replace('claude-', '') + ':' + x.tone).join(' ')}  ${grade.porque.slice(0, 120)}`);
    out.push({ id: c.id, title: c.title, replies, grade, total });
  }
  fs.writeFileSync(path.join(__dirname, 'ia-juizes-resultado.json'), JSON.stringify(out, null, 2));
  const avg = out.reduce((a, x) => a + x.total, 0) / (out.length || 1);
  console.log(`\nMédia: ${avg.toFixed(1)}/14 em ${out.length} conversas. Resultado em tests/ia-juizes-resultado.json`);
})().catch(e => { console.error('Parou: ' + e.message); process.exit(1); });

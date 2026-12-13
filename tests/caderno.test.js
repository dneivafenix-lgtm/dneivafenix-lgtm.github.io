// O caderno da nuvem: a mãe vê o que a nuvem guarda dela, corrige, faz esquecer e desliga a memória. Só neste telemóvel.
const { open, state, saved, ok, iso } = require('./lib');

const ago = n => iso(new Date(Date.now() - n * 864e5));
// Sem microfone; as gravações tocadas ficam em window.__aud e acabam logo.
const FAKE_AUDIO = `
  delete window.SpeechRecognition; delete window.webkitSpeechRecognition;
  window.__aud = [];
  HTMLMediaElement.prototype.play = function () { const s = this.getAttribute('src') || this.src; window.__aud.push(s.split('/').pop());
    setTimeout(() => this.dispatchEvent(new Event('ended')), 200); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};`;

// Uma mãe com memória: nome «Nuvi», cansada ontem, orgulhosa há 3 dias, e o abacate recusado anteontem.
const seed = (me = {}, mem = null) => {
  const st = state({}, 9);
  Object.assign(st.babies[0].log[7], { like: -1, date: ago(2) });
  const m = Object.assign({ name: 'Nuvi', met: ago(12), days: [ago(12), ago(5), ago(3), ago(2), ago(1)], moods: { [ago(1)]: 'tired', [ago(3)]: 'proud' } }, me);
  const init = FAKE_AUDIO + `
    if (!sessionStorage.getItem('pn-cd')) { sessionStorage.setItem('pn-cd', '1');
      localStorage.setItem('pn-nuvem-me', ${JSON.stringify(JSON.stringify(m))});
      ${mem ? `localStorage.setItem('pn-nuvem-mem', ${JSON.stringify(JSON.stringify(mem))});` : ''} }`;
  return { st, init };
};
const me = p => p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-me') || 'null'));
const bubble = p => p.locator('.cdsay p').textContent();
// Abre a conversa com a nuvem: no «Hoje», no mundo (a nuvem da clareira); noutro separador, pela nuvem do canto (que leva ao mundo).
const openStage = async p => {
  if (await p.locator('#isleWorld button.islenv').count()) await p.locator('#isleWorld button.islenv').dispatchEvent('click');
  else await p.locator('.nvdock').click();
  await p.waitForTimeout(2600);
  return p.locator('.cvsay > p, .nvstage .nvsay > p').first().textContent();
};
const fromSettings = async p => {
  await p.evaluate(() => [...document.querySelectorAll('.tabs button')].pop().click()); await p.waitForTimeout(400);
  await p.locator('.cdopen').click(); await p.waitForTimeout(500);
};
const rowBtn = (p, text, btn) => p.locator('.cdrow', { hasText: text }).locator('.cdbtn', { hasText: btn });
const noHScroll = p => p.evaluate(() => { const b = document.getElementById('sheetBody');
  return b.scrollWidth <= b.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; });

module.exports = async ({ browser, base }) => {
  // 1. Da conversa com a nuvem (no mundo): o botão do caderno abre-o, com a nuvem a dizer (só em balão) o que é.
  let { st, init } = seed();
  let p = await open(browser, base, { st, init });
  const recall = await openStage(p);
  ok(/cansada/.test(recall), 'controlo: sem mexer no caderno, a nuvem lembra-se de que ontem estavas cansada');
  await p.evaluate(() => { window.__aud = []; });
  await p.locator('.nvbookbtn').click(); await p.waitForTimeout(600);
  const txt = await p.locator('#sheetBody').innerText();
  ok(/O caderno da nuvem/.test(txt) && /Chamas-me Nuvi/.test(txt) && /Estavas cansada/.test(txt) && /Abacate/.test(txt) && /Conhecemo-nos/.test(txt),
    'abre-se do ecrã da nuvem e mostra o nome, como andaste, a recusa e desde quando falam');
  ok(await bubble(p) === 'Isto é o que guardo de ti. Só fica neste telemóvel.', 'a nuvem diz o que é o caderno, num balão');
  ok(!(await p.evaluate(() => window.__aud.some(a => /caderno/.test(a)))), 'frases novas sem gravação: não toca nenhum áudio');
  ok(await noHScroll(p), 'sem deslizar de lado a 390 px');
  // Corrigir o nome: fica guardado, a nuvem agradece e o nome por cima dela muda.
  await rowBtn(p, 'Chamas-me', 'Corrigir').click();
  await p.fill('.cdinput', 'algodão'); await p.locator('.cdedit .primary').click(); await p.waitForTimeout(300);
  ok((await me(p)).name === 'Algodão' && await bubble(p) === 'Obrigada. Fica corrigido.', 'corrigir o nome: guarda «Algodão» e a nuvem agradece');
  await p.locator('#sheet .sheethead .x').click(); await p.waitForTimeout(500);
  ok(await p.locator('.zonebar h2').textContent() === 'Algodão', 'ao voltar, o nome da nuvem (no título da conversa) já é o novo');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // 2. Nas Definições: esquecer o cansaço e a recusa → a nuvem já não fala disso; o diário fica igual.
  ({ st, init } = seed({ moods: { [ago(1)]: 'tired', [ago(3)]: 'proud', [ago(4)]: 'help' } }));
  p = await open(browser, base, { st, init });
  await fromSettings(p);
  const cd = await p.locator('#sheetBody').innerText();
  ok(/O caderno da nuvem/.test(cd), 'abre-se nas Definições');
  ok(!/muito difícil/.test(cd) && /Estavas orgulhosa/.test(cd) && (await me(p)).moods[ago(4)] === 'help',
    'o dia de um pedido de ajuda não aparece no caderno (continua guardado até «Esquecer tudo»)');
  await rowBtn(p, 'Estavas cansada', 'Esquecer').click(); await p.waitForTimeout(200);
  await rowBtn(p, 'Abacate', 'Esquecer').click(); await p.waitForTimeout(200);
  let m = await me(p);
  ok(!m.moods[ago(1)] && m.moods[ago(3)] === 'proud' && m.hush.length === 1 && await bubble(p) === 'Pronto, esqueci.', 'esquecer: sai o cansaço de ontem e a recusa; o resto fica');
  ok((await saved(p)).babies[0].log.some(e => e.food === 'avocado' && e.like === -1), 'a recusa continua no diário do bebé');
  await p.locator('#sheet .sheethead .x').click(); await p.waitForTimeout(400);
  const said = await openStage(p);
  ok(!/cansada/.test(said) && !/não correu bem/.test(said), `depois de esquecer, a nuvem não volta a falar disso («${said.slice(0, 50)}…»)`);
  await p.context().close();

  // 3. Esquecer tudo, com confirmação.
  ({ st, init } = seed());
  p = await open(browser, base, { st, init });
  await fromSettings(p);
  const before = (await saved(p)).babies[0].log.length;
  await p.locator('.cdall .danger').click(); await p.waitForTimeout(200);
  ok(await me(p) && (await me(p)).name === 'Nuvi', 'esquecer tudo pede confirmação antes de apagar');
  await p.locator('.cdall .danger', { hasText: 'Sim' }).click(); await p.waitForTimeout(300);
  const after = await p.locator('#sheetBody').innerText();
  m = await me(p);
  ok(!m.name && !m.days && !m.moods && !m.met && /Ainda não me deste um nome/.test(after) && !/Abacate/.test(after) && await bubble(p) === 'Pronto, esqueci tudo. Continuo aqui contigo.',
    'esquecer tudo: a memória fica vazia e o caderno também');
  ok((await saved(p)).babies[0].log.length === before, 'o diário do bebé fica como estava');
  await p.locator('#sheet .sheethead .x').click(); await p.waitForTimeout(400);
  ok(!/cansada|não correu bem/.test(await openStage(p)), 'depois de esquecer tudo, a nuvem não se lembra de nada');
  await p.context().close();

  // 4. «A nuvem pode lembrar-se de mim» desligado: não guarda nada de novo e não fala de outros dias.
  ({ st, init } = seed());
  p = await open(browser, base, { st, init });
  await fromSettings(p);
  await p.locator('.cdswitch input').uncheck(); await p.waitForTimeout(200);
  ok((await me(p)).off === true && await bubble(p) === 'Está bem. A partir de agora, não guardo nada de novo.', 'desligar a memória: fica guardado e a nuvem confirma');
  await p.locator('#sheet .sheethead .x').click(); await p.waitForTimeout(400);
  const quiet = await openStage(p);
  ok(!/cansada|não correu bem|Da última vez/.test(quiet), 'com a memória desligada, a nuvem não fala de outros dias');
  if (await p.locator('.nvtype').isHidden()) await p.locator('.nvwrite, .montewrite').first().click();
  await p.fill('.nvtype input', 'estou exausta'); await p.press('.nvtype input', 'Enter'); await p.waitForTimeout(1500);
  m = await me(p);
  ok(!m.moods[iso(new Date())] && !m.days.includes(iso(new Date())), 'com a memória desligada, não guarda o dia nem como estavas');
  await p.locator('.nvbookbtn').click(); await p.waitForTimeout(400);
  await p.locator('.cdswitch input').check(); await p.waitForTimeout(200);
  ok(!(await me(p)).off && await bubble(p) === 'Obrigada. Vou voltar a lembrar-me de ti.', 'voltar a ligar a memória');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // 5. Notas do modo IA: corrigir e esquecer cada uma.
  ({ st, init } = seed({}, ['Gosta de chá ao fim da tarde', 'Trabalha por turnos']));
  p = await open(browser, base, { st, init });
  await fromSettings(p);
  await rowBtn(p, 'Gosta de chá', 'Corrigir').click();
  await p.fill('.cdinput', 'Gosta de café ao fim da tarde'); await p.press('.cdinput', 'Enter'); await p.waitForTimeout(200);
  await rowBtn(p, 'Trabalha por turnos', 'Esquecer').click(); await p.waitForTimeout(200);
  // A memória do modo IA passou a ser { v: 2, profile, notes: [{ d, t, mood }] } (a lista antiga de frases passa a notas de hoje).
  const memAfter = await p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-mem')));
  ok(memAfter && memAfter.v === 2 && JSON.stringify(memAfter.notes.map(n => n.t)) === JSON.stringify(['Gosta de café ao fim da tarde']), 'notas da IA: corrigir e esquecer cada uma');
  await p.context().close();

  // 6. «Reduzir movimento» e ecrã de 375 px: sem animações em ciclo, sem erros e sem deslizar de lado.
  ({ st, init } = seed());
  p = await open(browser, base, { st, init, ctx: { reducedMotion: 'reduce', viewport: { width: 375, height: 667 } } });
  await fromSettings(p);
  const moving = await p.evaluate(() => [...document.querySelectorAll('.cdtop, .cdtop *')].some(e => {
    const s = getComputedStyle(e); return s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.02 && s.animationIterationCount === 'infinite'; }));
  ok(!moving && await noHScroll(p), 'com «reduzir movimento» e a 375 px: nuvem parada e sem deslizar de lado');
  await rowBtn(p, 'Chamas-me', 'Corrigir').click(); await p.waitForTimeout(200);
  ok(await noHScroll(p), 'a corrigir o nome, também sem deslizar de lado');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();
};

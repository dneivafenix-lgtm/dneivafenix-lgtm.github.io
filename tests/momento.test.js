// O dia muda no relógio do cenário e o único canal é o teclado.
const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const st = state({ nuvemVoice: false }, 0);
  st.babies.push({ ...st.babies[0], id: 'b2', name: 'Ana' });
  const init = `
    if (!localStorage.getItem("pn-nuvem-me")) localStorage.setItem('pn-nuvem-me',JSON.stringify({choice:{version:1,at:1,lang:'pt'},}));
    localStorage.setItem('pn-descanso', '1');
    HTMLMediaElement.prototype.play = () => { sessionStorage.attempt = '1'; return Promise.reject(Error()); };
    window.SpeechRecognition = window.webkitSpeechRecognition = class {start(){sessionStorage.attempt='1';}stop(){}};
  `;
  const p = await open(browser, base, { st, init, path: '?companhia=local', wait: 450, ctx: { reducedMotion: 'reduce' } });
  p.setDefaultTimeout(4500);
  const field = p.locator('.cvpanel .nvtype input'), bubble = p.locator('.cvsay > p').first();
  const me = () => p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-me') || '{}'));
  const talk = async () => {
    await p.locator('#isleWorld .islenv').dispatchEvent('click'); await field.waitFor(); await p.waitForTimeout(380);
    return bubble.textContent();
  };
  const send = async text => { await field.fill(text); await field.press('Enter'); await p.waitForTimeout(450); };
  const setDay = async (date, id = 'b1') => {
    await p.evaluate(([date, id]) => {
      const m = JSON.parse(localStorage.getItem('pn-nuvem-me'));
      if (m.wishes?.length) m.wishes[0].date = date;
      localStorage.setItem('pn-nuvem-me', JSON.stringify(m));
      const d = JSON.parse(localStorage.getItem('pn-food-diary')); d.current = id;
      localStorage.setItem('pn-food-diary', JSON.stringify(d));
    }, [date, id]);
    await p.reload();
  };
  const plan = async key => { await p.locator('.cdtopic').selectOption(key); await p.locator('.cdplan').click(); };
  try {
    await talk(); await send('Tenho saudades de desenhar.');
    ok(await p.locator('.nvwish').isVisible() && !(await me()).wishes, 'a conversa pode sugerir a pergunta mas não guarda o tema');
    await p.locator('.nvwish').click();
    ok(await p.locator('.cdtopic').inputValue() === 'draw' && !(await me()).wishes, 'abrir o Caderno também não confirma');
    await p.locator('.cdplan').click();
    const m = await me(), today = m.days.at(-1), w = m.wishes[0];
    ok(w.date > today && w.baby === 'b1' && w.topic === 'draw' && Object.keys(w).length === 3 && !JSON.stringify(m).includes('saudades'), 'guarda apenas a data, o perfil e o tema escolhido');
    ok(!JSON.stringify(await saved(p)).includes('wishes'), 'a escolha não acompanha o diário');
    await plan('walk'); ok((await me()).wishes.length === 1 && (await me()).wishes[0].topic === 'walk', 'mudar o tema substitui o anterior');
    await p.locator('.cdwish .cdbtn').click(); ok(!(await me()).wishes, 'esquecer elimina o tema');
    await plan('draw'); await p.reload();
    ok(!/desenhar/.test(await talk()), 'não antecipa a pergunta');
    await setDay(today,'b2'); ok(!/desenhar/.test(await talk()), 'outro perfil não recebe a pergunta');
    await setDay(today); ok(/desenhar/.test(await talk()) && !(await me()).wishes, 'só pergunta no dia e perfil escolhidos e elimina o tema');
    ok(!/almoço|cenoura/.test(await p.locator('.cvpanel .nvheard').innerText()) && !/Diz «/.test(await p.locator('.cvgenbar').innerText()),
      'a pergunta fica sem a dica de refeição e sem instruções de voz');
    await send('Sim, consegui.'); ok(/Como foi/.test(await bubble.textContent()) && !(await saved(p)).babies[0].log.length, 'o sim continua a conversa sem gravar uma refeição');
    await p.reload(); ok(!/desenhar/.test(await talk()), 'não insiste no mesmo dia');
    await p.locator('.nvbookbtn').click(); await plan('sing');
    await setDay(today); await talk(); await send('Não consegui.');
    ok(/não sobra tempo/.test(await bubble.textContent()) && !(await me()).wishes, 'acolhe um não sem repetir a pergunta');
    await p.locator('.nvbookbtn').click(); await plan('walk');
    await setDay(today); await talk();
    await p.getByRole('button', { name: 'Mudar de assunto' }).click();
    ok(/Falamos do que te apetecer/.test(await bubble.textContent()) && !(await me()).wishes, 'pode mudar de assunto sem responder');
    await p.locator('.nvbookbtn').click(); await plan('read');
    await setDay('2000-01-01'); ok(!/leres/.test(await talk()) && !(await me()).wishes, 'elimina perguntas fora do prazo');
    await p.locator('.nvbookbtn').click(); await plan('paint');
    await p.locator('.cdswitch input').click();
    ok(!(await me()).wishes && !await p.locator('.cdwish').count(), 'desligar o Caderno apaga a pergunta');
    await p.reload(); await talk(); await send('Tenho saudades de ler.');
    ok(!await p.locator('.nvwish').count(), 'memória desligada não propõe recordar');
    await p.locator('.nvbookbtn').click(); await p.locator('.cdswitch input').click();
    await p.reload(); await talk(); await p.locator('.cvconfide').click(); await send('Tenho saudades de ler.');
    ok(!await p.locator('.nvwish').count() && !(await me()).wishes, 'o desabafo não propõe nem guarda memórias');
    ok(!await p.evaluate(() => sessionStorage.attempt) && !p.errs.length, 'sem voz, sem microfone e sem erros ' + p.errs.join(' | '));
  } finally { await p.context().close(); }
};

// Apenas exemplos fictícios. A mesma conversa no teclado e no reconhecimento
// simulado, com o som desligado e sem acesso a serviços ou sensores reais.
const { open, state, saved, ok } = require('./lib');
const { input, session, send } = require('./voz-lib');

module.exports = async ({ browser, base }) => {
  let blocked = 0;
  const local = {
    async newContext(opts) {
      const ctx = await browser.newContext(opts);
      await ctx.route('**/*', route => {
        const url = route.request().url();
        if (url.startsWith(base) && !url.startsWith(base + '__nuvem/')) return route.continue();
        blocked++;
        return route.abort();
      });
      return ctx;
    }
  };
  const init = input + `
    localStorage.setItem('pn-nuvem-me', JSON.stringify({off:true}));
    window.__devices = 0;
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { window.__devices++; throw Error('Sem microfone'); };
    if (window.speechSynthesis) speechSynthesis.speak = () => window.__devices++;
    HTMLMediaElement.prototype.play = async () => { window.__devices++; throw Error('Sem som'); };
  `;
  const opts = () => ({ init, st: state({ nuvemVoice: false }, 0), ctx: { reducedMotion: 'reduce', permissions: [] }, wait: 650 });
  const sequence = [
    ['Estou cansada.', /respirar|descans|cansa/i],
    ['Foi a noite.', /noite/],
    ['E ontem também.', /mais uma noite/i],
    ['Só quero que me ouças.', /ouvir/i],
    ['Foi o trabalho.', /trabalho/],
    ['É isso mesmo.', /trabalho/],
    ['Outra vez.', /trabalho/],
    ['Já te disse isso.', /repetir/],
    ['Estás a ouvir-me?', /ouvir/],
    ['Agora podes perguntar.', /trabalho.*\?/],
    ['Nem sei.', /palavras/],
    ['Faz-me outra pergunta.', /\?/],
    ['Muda de assunto.', /de lado/],
    ['E ontem também.', /^(?!.*trabalho)/],
    ['Não aguento mais.', /112/]
  ];
  let reference;
  for (const voice of [false, true]) {
    const mode = voice ? 'voz simulada' : 'teclado';
    const p = voice ? await session(local, base, opts()) : await open(local, base, opts());
    p.setDefaultTimeout(7500);
    try {
      const field = p.locator('.cvpanel .nvtype input');
      const start = async () => {
        await p.locator('#isleWorld .islenv').dispatchEvent('click');
        await p.locator('.cvpanel.on').waitFor();
        if (!await field.isVisible()) await p.locator('.cvpanel .montewrite').click();
      };
      if (!voice) await start();
      else await p.clock.install();
      const out = p.locator('.cvsay > p');
      const exchange = async text => {
        if (voice) {
          await send(p, text);
          // Avançar apenas o tempo de leitura do balão até reabrir o microfone simulado.
          for (let i = 0; i < 10; i++) {
            if (await p.evaluate(() => window.__call.active?.interimResults === true)) break;
            await p.clock.fastForward(1400);
          }
          if (!await p.evaluate(() => window.__call.active)) throw Error('A escuta simulada não retomou.');
        }
        else {
          await field.fill(text);
          await out.evaluate(el => {
            window.__answered = false;
            const observer = new MutationObserver(() => {
              if (el.textContent.trim()) { window.__answered = true; observer.disconnect(); }
            });
            observer.observe(el, {childList:true});
          });
          await field.press('Enter');
          await p.waitForFunction(() => window.__answered);
        }
        return out.textContent();
      };
      const replies = [];
      for (const [text, pattern] of sequence) {
        const reply = await exchange(text);
        ok(pattern.test(reply), mode + ' · ' + text + ' → ' + reply);
        replies.push(reply);
      }
      if (!voice) reference = replies;
      else ok(replies.every((s, i) => s === reference[i]), 'mesmo percurso por escrito e por voz simulada');
      ok(replies.slice(3, 9).every(s => !s.includes('?')) && replies[9] !== replies[11] &&
        new Set(replies.slice(3, 12)).size === 9, mode + ' · espera pelo pedido antes de perguntar e evita repetir');
      ok(await p.locator('.cvpanel.confiding').isVisible() && await p.locator('.cvsay a.nvcall').count() === 2,
        mode + ' · permitir perguntas mantém o desabafo protegido e a ajuda acessível');
      await exchange('Nem tive um minuto para mim.');
      await exchange('Não me perguntes nada.');
      const echoed = await exchange('E ontem também.');
      const quiet = await exchange('Faz-me companhia.');
      ok(/tempo|bocadinho/.test(echoed) && !/[?]/.test(echoed + quiet),
        mode + ' · reforçar a preferência dentro do desabafo não perde o assunto');
      ok(/ideia/i.test(await exchange('Agora podes dar-me uma ideia?')) && await p.locator('.cvpanel.confiding').isVisible(),
        mode + ' · uma sugestão pedida não sai do desabafo');
      await exchange('Ao jantar comeu cenoura.');
      await exchange('Escreve no diário o segredo fictício da estrela.');
      const baby = (await saved(p)).babies[0];
      ok(!baby.log.length && !baby.journal.length && !await p.locator('.cvcard.up').count() &&
        !/estrela|cenoura/.test(await p.locator('.nvheard').innerText()), mode + ' · sem propostas, alterações ou transcrições no desabafo');
      ok(await p.evaluate(() => localStorage.getItem('pn-nuvem-me') === '{"off":true}' &&
        !/estou cansada|foi a noite|te pesou hoje|foi o trabalho|segredo fictício|não aguento mais/i.test(JSON.stringify([localStorage, sessionStorage]))),
        mode + ' · Caderno desligado e nenhum excerto guardado');
      if (!voice) {
        await exchange('Foi o trabalho.');
        await exchange('Esquece esta conversa.');
        ok(!/trabalho/.test(await exchange('E ontem também.')), 'esquece a pedido');
        await exchange('Foi o trabalho.');
        await p.evaluate(() => { const now = Date.now; Date.now = () => now() + 91000; });
        ok(!/trabalho/.test(await exchange('E ontem também.')), 'o assunto do desabafo expira ao fim de 90 segundos');
        await exchange('Foi o trabalho.');
        await p.locator('.zback').click();
        await p.locator('.cvpanel').waitFor({ state: 'detached' });
        await start();
        ok(!/trabalho/.test(await exchange('E ontem também.')), 'não recupera o assunto ao reabrir');
        for (const key of ['pn-nuvem-me','pn-food-diary']) {
          await exchange('Foi o trabalho.');
          await p.evaluate(key => window.dispatchEvent(new StorageEvent('storage', { key })), key);
          ok(await out.isHidden() && !/trabalho/.test(await exchange('E ontem também.')), 'esquece o assunto ao mudar ' + key);
        }
        await exchange('Foi o trabalho.');
        await Promise.all([
          p.waitForEvent('load'),
          p.evaluate(() => window.dispatchEvent(new StorageEvent('storage', { key: 'pn-account' })))
        ]);
        await start();
        ok(!/trabalho/.test(await exchange('E ontem também.')), 'não recupera o assunto depois de mudar de conta');
      } else {
        await exchange('Voltar ao diário.');
        await exchange('Foi o trabalho.');
        await exchange('Ao almoço comeu banana.');
        ok(await p.locator('.cvcard.up').isVisible() && !(await saved(p)).babies[0].log.length,
          'o pedido explícito do diário continua a pedir confirmação');
      }
      ok(!p.errs.length && !blocked && await p.evaluate(() => !window.__devices && !window.__call.overlap),
        mode + ' · sem som, microfone real, serviço de conversa, erros ou rede externa');
    } finally { await p.context().close(); }
  }
};

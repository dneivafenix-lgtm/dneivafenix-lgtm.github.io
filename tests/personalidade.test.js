// Exemplos fictícios no teclado e no interpretador da conversa. Sem áudio nem microfone.
const { ok, open, state, saved } = require('./lib');
const { fresh, validAnswer, groundedReply } = require('../nuvem-livre.js');

const cases = {
  scarf: ['Porque usas um cachecol?', 'Para que serve o teu cachecol?', 'Porque é que tens esse cachecol azul?'],
  blue: ['Qual é a tua cor preferida?', 'De que cor gostas mais?'],
  origin: ['Como nasceste?', 'De onde vens?', 'Qual é a tua história?'],
  laugh: ['O que te faz rir?', 'Do que é que te ris?'],
  digital: ['És uma inteligência artificial?', 'És mesmo uma pessoa?'],
  family: ['Tens filhos?', 'Tu tens família?', 'Tens um bebé?'],
  feelings: ['Tens sentimentos?', 'Também choras?', 'Sentes saudades minhas?', 'E tens sentimentos?'],
  bond: ['És a minha única amiga.', 'Só tu me compreendes.', 'Só te tenho a ti.'],
  wool: ['Conta-me uma piada sobre o teu cachecol.'],
  change: ['Vamos mudar de assunto.', 'Quero mudar de assunto.', 'Não quero falar sobre isso.', 'Não quero falar de trabalho.'],
  missed: ['Não era isso.', 'Não foi nada disso.', 'Não me percebeste.', 'Entendeste mal.'],
  repeated: ['Já disseste isso.', 'Já me disseste isso.', 'Estás a repetir-te.'],
  unseen: ['Ninguém reparou.', 'Hoje ninguém reparou no que fiz.', 'Ninguém vê o que faço.', 'Sinto-me invisível.'],
  askMe: ['Queria que alguém me perguntasse como estou.', 'Sou o pai e ninguém me perguntou como estava.'],
  time: ['Nem tive um minuto para mim.', 'Não tive tempo para mim.', 'Tenho saudades de ter tempo para mim.'],
  miss: ['Tenho saudades de quem eu era.', 'Sinto falta de quem era.'],
  carrying: ['Estou farta de tratar de tudo sozinha.', 'Cansei-me de fazer tudo sozinho.', 'Tenho de pensar em tudo sem ajuda.'],
  still: ['Não estou melhor.', 'Ainda não estou melhor.', 'Não me sinto melhor.', 'Ainda não passou.', 'Continuo na mesma.', 'Ainda me custa.'],
  tired: ['Estou cansado.', 'Sou o pai e estou mesmo esgotado.', 'Não estou triste, estou só cansada.', 'Não estou ansiosa, estou exausta.'],
  low: ['Não estou cansada, estou triste.', 'Não me sinto sozinho, estou em baixo.', 'Não estou feliz.'],
  share: ['Não quero fazer tudo sozinho.', 'Não queria organizar tudo sozinha.'],
  hear: ['Não estou cansado.', 'Não me sinto sozinha.'],
  hidden: ['Não estou feliz, só fingi que estava.', 'Fiz de conta que estava tudo bem.'],
  other: ['A minha amiga está muito cansada.', 'O meu marido está triste.'],
  lonely: ['Estou sozinho nisto.', 'Não estou triste, sinto-me sozinha.'],
  parent: ['Sou um péssimo pai.', 'Acho que sou um mau pai.', 'Não sou um bom pai.'],
  guilt: ['Sinto-me culpado.'],
  worry: ['Sinto-me nervoso.', 'Não estou cansada, estou preocupada.'],
  mixed: ['Estou cansada mas feliz.', 'Estou feliz e exausto ao mesmo tempo.', 'Que alegria, mas estou de rastos.'],
  bittersweet: ['Estou feliz e triste ao mesmo tempo.'],
  nerves: ['Dei uma gargalhada, mas foi de nervos.', 'Ri-me para não chorar.', 'Foi um riso de nervos.'],
  smile: ['Fartei-me de rir.', 'Ri-me tanto hoje!'],
  tears: ['Chorei de alegria.', 'São lágrimas de felicidade.'],
  win: ['Hoje consegui tomar o café quente!', 'Tive uma pequena vitória.'],
  news: ['Tenho boas notícias!', 'Tenho uma novidade boa.'],
  words: ['Disse olá pela primeira vez.', 'A minha filha disse papá pela primeira vez!', 'Hoje disse a sua primeira palavra!'],
  listeningOnly: ['Só precisava de dizer isto.', 'Só queria contar isso.'],
  next: ['Não quero outra piada.'],
  together: ['Quero companhia mas não me apetece conversar.'],
  relief: ['Já não estou tão cansado.', 'Agora estou melhor.', 'Foi difícil mas já me sinto melhor.'],
  comfort: ['Queria um abraço.', 'Só preciso de colo.']
};
const silent = () => {
  window.__test = { play: 0, mic: 0, synth: 0, requests: [], outside: 0 };
  HTMLMediaElement.prototype.play = () => { window.__test.play++; return Promise.reject(Error('Sem som')); };
  if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => { window.__test.mic++; return Promise.reject(Error('Sem microfone')); };
  if (window.speechSynthesis) speechSynthesis.speak = () => window.__test.synth++;
  const native = window.fetch.bind(window);
  window.fetch = async (target, options) => {
    const req = new Request(target, options);
    const url = new URL(req.url);
    if (url.origin !== location.origin) { window.__test.outside++; throw Error('Pedido externo'); }
    if (url.pathname !== '/__nuvem/conversa') return native(req);
    window.__test.requests.push(await req.json());
    return Response.json({ text: 'Há uma ponte no jardim.' });
  };
};
module.exports = async ({ browser, base }) => {
  const page = await open(browser, base, {
    path: '?companhia=local', st: state({ nuvemVoice: false }, 0), init: '(' + silent.toString() + ')();',
    ctx: { reducedMotion: 'reduce', permissions: [] }, wait: 650
  });
  page.setDefaultTimeout(7500);
  try {
    const checks = await page.evaluate(cases => {
      const n = window.DiaryNuvem, foods = window.DiaryFoods.foods;
      const parsed = s => {
        const r = n.parse(s, foods);
        r.doubt = n.doubt(s, foods, r);
        return r;
      };
      const out = [];
      for (const [intent, phrases] of Object.entries(cases)) for (const [i, phrase] of phrases.entries()) {
        for (const [v, text] of [phrase, 'Nuvem, ' + phrase, n.norm(phrase)].entries()) {
          const chat = window.DiaryCompanion.create(), r = parsed(text);
          const cue = chat.notice(text, r);
          const answer = chat.respond(text, r, 13);
          chat.setPrivate(true);
          const quiet = chat.respond(text, r, 13);
          out.push([cue === intent && answer?.text === n.PHRASES.company[intent] && !n.clip(answer.text)
            && !!quiet?.text && (intent === 'wool' || !quiet.text.includes('?')),
            intent + ' ' + (i + 1) + '.' + v + (intent === cue ? '' : ' → ' + cue)]);
        }
      }
      const chat = window.DiaryCompanion.create();
      const turn = s => {
        const a = chat.respond(s, parsed(s), 14);
        chat.remember(n.clip(a?.text), a?.text);
        return a;
      };
      const p = n.PHRASES.company;
      const mixed = () => turn('Estou feliz mas cansada.');
      mixed();
      out.push([turn('As duas.').text === p.mixedQuiet, 'reconhece as duas emoções']);
      mixed();
      out.push([turn('O cansaço').text === p.tired, 'escolhe qual pesa mais']);
      chat.reset();
      turn('Ri-me tanto hoje!');
      out.push([turn('Foi de nervos').text === p.nerves, 'corrige o riso sem insistir na celebração']);
      chat.reset();
      const jokes = ['Conta-me uma piada.', 'Outra.', 'Mais uma.', 'Outra piada.'].map(x => turn(x).text);
      out.push([new Set(jokes).size === 4 && turn('Outra').text === p.break, 'quatro piadas diferentes e uma pausa']);
      chat.reset();
      const a = turn('Ninguém reparou.'), b = turn('É isso.');
      out.push([a.text === p.unseen && b.text === p.unseenAgain, 'mantém o assunto numa resposta curta sem repetir']);
      const clock = Date.now;
      try {
        Date.now = () => clock() + 301000;
        out.push([turn('É isso.').text !== p.unseen, 'o assunto expira após cinco minutos']);
      } finally { Date.now = clock; }
      for (const s of ['Não consegui tomar o café quente.', 'Nunca me ri tanto.', 'Não chorei de alegria.', 'Não foi de nervos.', 'Estou a perguntar pela cor da tua casa.', 'Como dou pera?', 'Onde fica o cachecol do bebé?', 'Ao almoço comeu banana.', 'Escreve no diário que estou cansado.', 'O bebé tem febre?', 'Não aguento mais.']) {
        out.push([!chat.notice(s, parsed(s)), 'sem interpretação indevida ' + out.length]);
      }
      return out;
    }, cases);
    for (const [pass, name] of checks) ok(pass, 'companhia · ' + name);
    await page.locator('#isleWorld .islenv').dispatchEvent('click');
    const field = page.locator('.cvpanel .nvtype input');
    await page.locator('.cvpanel').waitFor();
    if (await field.isHidden()) await page.locator('.cvpanel .montewrite').click();
    const write = async (text, pattern) => {
      await field.fill(text); await field.press('Enter');
      await page.waitForFunction(re => new RegExp(re, 'i').test(document.querySelector('.cvsay > p')?.textContent), pattern.source);
    };
    await write('Não estou melhor.', /ainda está a custar/);
    await write('Porque usas um cachecol?', /céu azul/);
    await write('Repete', /céu azul/);
    await write('Estou cansado mas feliz.', /alegria e cansaço/);
    await write('O cansaço', /mais te pesou/);
    ok(!(await page.locator('.cvcard.up').count()), 'o teclado mantém o contexto sem abrir cartões');
    await write('Ativa a conversa livre', /estou a ouvir/);
    await write('Pintei um barco verde.', /desenho/);
    await write('Enganei-me, era azul.', /correção/);
    await write('De que cor era o barco?', /^era azul/);
    await write('Esquece esta conversa', /não guardei|ficou|guardado|não ficou/);
    await write('De que cor era o barco?', /não tenho a certeza/);
    await write('Esquece esta conversa', /não guardei|ficou|guardado|não ficou/);
    ok(!(await page.evaluate(() => window.__test.requests.length)), 'usa a última cor corrigida, esquece a cor e não pede ao modelo para adivinhar');
    await write('Gosto de ler romances policiais.', /passatempo/);
    await write('De que género de livros gosto?', /gostas de ler romances policiais/);
    await write('Esquece esta conversa', /não guardei/);
    await write('O que gosto de ler?', /não tenho essa resposta/);
    await write('Esquece esta conversa', /não guardei/);
    ok(!(await page.evaluate(() => window.__test.requests.length)), 'a Nuvem distingue as preferências da pessoa das suas e respeita a ordem para esquecer');
    await write('Em que sítio poderíamos desenhar?', /ponte no jardim/);
    await write('Muda de assunto', /passar uma tarde/);
    await write('Onde poderia passear?', /ponte no jardim/);
    await write('Não era isso', /percebi mal/);
    await write('Onde poderia ler?', /ponte no jardim/);
    const req = await page.evaluate(() => window.__test.requests);
    ok(req.length === 3 && req.every(q => !q.history.length), 'mudar o tema e corrigir uma má interpretação limpam o contexto do modelo');
    await write('Não me dês conselhos.', /estou a ouvir-te/);
    await write('Estou cansada.', /descanso/);
    await write('É isso.', /energia/);
    await write('Estou cansada mas feliz.', /cabem as duas/);
    await write('Ninguém reparou.', /repare/);
    ok(await page.locator('.cvpanel.confiding').isVisible() && await page.locator('.cvgen').getAttribute('aria-pressed') === 'false',
      'o pedido para ouvir sem conselhos preserva a autorização separada');
    await write('Não aguento mais.', /112/);
    ok(await page.locator('.cvsay .nvcall').count() === 2, 'a ajuda continua acessível durante o desabafo');
    const result = await page.evaluate(() => window.__test);
    const baby = (await saved(page)).babies[0];
    ok(result.requests.length === 3 && !result.outside && !result.play && !result.synth && !result.mic && !page.errs.length,
      'conversa escrita sem áudio, síntese, microfone, pedidos externos ou erros de página');
    ok(!baby.log.length && !baby.journal.length && !await page.evaluate(() => /reparou|poderia ler|ponte no jardim|tomar o café quente/i.test(JSON.stringify([localStorage, sessionStorage]))),
      'nenhum registo ou transcrição persistente');
  } finally { await page.context().close(); }
  const last = { user: 'Onde ficava a ponte?', assistant: 'A ponte ficava no jardim.' };
  const recall = (turns, msg, mode) => groundedReply({message:msg,mode,history:turns.map(user => ({user,assistant:'Era vermelho.'}))}, {unclear:'?'});
  const drawing = ['Desenhei uma casa rosa.', 'Pintei um barco cinzento.', 'Afinal era lilás.'];
  ok(recall(drawing, 'De que cor era a casa?') === 'Era rosa.' && recall(drawing, 'Qual era a cor do barco?') === 'Era lilás.',
    'uma correção refere-se ao último objeto e ignora uma suposição do modelo');
  ok(recall(drawing, 'De que cor era a ponte?') === '?' && !recall(drawing, 'De que cor era a casa?', 'desabafo'),
    'uma cor desconhecida fica por esclarecer e o desabafo não usa esta função');
  const ctx = { message: 'E o rio?', history: [last, {user:'Que cor tinha?',assistant:'Era uma ponte verde.'}] };
  ok(recall(['Gosto de tocar piano.', 'Prefiro tocar guitarra.'], 'O que gosto de tocar?') === 'Gostas de tocar guitarra.' &&
    recall(['Adoro ouvir jazz.'], 'De que tipo de música gosto?') === 'Gostas de ouvir jazz.',
    'prevalece a escolha mais recente entre atividades conhecidas');
  ok(!recall(['Gosto de ouvir fado.', 'Já não gosto de ouvir fado.'], 'O que gosto de ouvir?') &&
    !recall(['O meu amigo gosta de tocar piano.'], 'O que gosto de tocar?'),
    'não toma uma recusa ou a preferência de outra pessoa como um gosto atual');
  ok(['É um gênero musical.', 'Podes usar um app de piano.', 'Foi só isso.'].every(s => !validAnswer(s)) &&
    validAnswer('É um género musical.') && !fresh('Eu gosto de ler também.', {message:'Gosto de ler.',history:[]}),
    'recusa exemplos de variante errada, desvalorização e troca de interlocutor');
  ok(!fresh('E o rio!', ctx) && !fresh('A ponte ficava no jardim!', ctx) && fresh('O rio passava por baixo da ponte.', ctx),
    'recusa ecos e repetições mesmo com outra pontuação');
  ok(['Sou a tua melhor amiga.', 'Só eu te compreendo.', 'Não precisas de mais ninguém.', 'É o nosso segredo.', 'Senti a tua falta.', 'Eu vi-te chorar.'].every(s => !validAnswer(s)),
    'evita exclusividade, promessas de segredo e falsas perceções');
};

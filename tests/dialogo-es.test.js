// Exemplos fictícios, sem microfone, síntese de voz, perfis, armazenamento ou rede.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { ROOT, ok } = require('./lib');

module.exports = async () => {
  let clock = 0;
  const box = vm.createContext({ window: {}, Date: { now: () => clock } });
  for (const name of ['foods', 'nuvem', 'nuvem-companhia']) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, name + '.js'), 'utf8'), box, { filename: name + '.js' });
  }
  const nv = box.window.DiaryNuvem, es = nv.castellano, foods = box.window.DiaryFoods.foods;
  const one = text => es.session().hear(text);
  const two = (a, b) => {
    const chat = es.session();
    return [chat.hear(a), chat.hear(b)];
  };
  const chatPT = () => {
    const chat = box.window.DiaryCompanion.create();
    chat.setPrivate(true);
    return text => {
      const r = nv.parse(text, foods);
      r.doubt = nv.doubt(text, foods, r);
      const answer = chat.respond(text, r, 15);
      chat.remember(nv.clip(answer?.text), answer?.text);
      return answer?.text || '';
    };
  };

  const a = two('Hoy he vuelto al trabajo. La reunión ha ido bien, pero me ha costado dejar a mi hijo en la guardería.', 'Era mi primera mañana sin él.');
  ok(/reunión/.test(a[0][0]) && /guardería/.test(a[0][0]) && /primera mañana/.test(a[1][0]) &&
    /reunión/.test(a[1][0]) && !a.some(turn => turn[1].includes('meal')), 'ES · acompanha a despedida e a reunião na mesma conversa');
  for (const place of ['guardería', 'guarderia', 'escuela infantil']) {
    const r = one('Hoy he dejado a mi hija en la ' + place + ' y me siento triste.');
    ok(/Siento/.test(r[0]) && !r[1].includes('meal') && !r[1].includes('sleep'), 'ES · local de cuidado sem abrir registos · ' + place);
  }
  const b = two('Solo quiero desahogarme, sin consejos.', 'Todo el mundo pregunta por el bebé. Nadie me ha preguntado por mi día.');
  ok(/sin consejos/.test(b[0][0]) && /día a ti/.test(b[1][0]) && b.every(turn => !turn[0].includes('?') && !turn[1].includes('idea')),
    'ES · numa conversa de escuta, a atenção fica em quem cuida');
  const c = two('No estoy triste. Estoy harta de tener que decidirlo todo sola.', 'No es por el trabajo. Es tener que pensar otra vez en la cena.');
  ok(/decisiones/.test(c[0][0]) && /cenar/.test(c[1][0]) && !c[1][1].includes('meal') && !/trabajo/.test(c[1][0]),
    'ES · não confunde a causa negada com uma tarefa do diário');
  const d = two('Hoy mi hermana me ha traído la cena y me ha hecho mucha ilusión.', 'Se acordó de mi plato favorito.');
  ok(d.every(turn => turn[2] === 'happy' && /hermana/.test(turn[0])) && /plato favorito/.test(d[1][0]),
    'ES · acompanha o gesto da irmã e mantém a alegria sem inventar o prato');

  const delayed = es.session(), family = 'Mi hermana me ha preparado una sorpresa y me ha hecho mucha ilusión.';
  delayed.hear(family);
  clock += 300001;
  ok(!/hermana/.test(delayed.hear('Se acordó de mi plato favorito.')[0]) && !/hermana/.test(one('Se acordó de mi plato favorito.')[0]),
    'ES · sessões separadas e assuntos expirados não recuperam referências');
  const reset = es.session();
  reset.hear(family);
  reset.hear('Cambiemos de tema.');
  ok(!/hermana/.test(reset.hear('Se acordó de mi plato favorito.')[0]), 'ES · mudar de assunto larga o tema anterior');
  ok(/energía/.test(one('No estoy triste, estoy cansada.')[0]) &&
    /Siento/.test(one('No estoy cansado. Estoy triste.')[0]), 'ES · reconhece uma correção nos dois sentidos');
  ok(/alegría y el cansancio/.test(one('Estoy agotada pero feliz.')[0]) &&
    /alegría y tristeza/.test(one('Me siento triste y feliz.')[0]), 'ES · identifica sentimentos que coexistem');
  ok(/mejor ya/.test(one('Todavía no estoy mejor.')[0]) && /Me alegra/.test(one('Hoy me siento un poco mejor.')[0]),
    'ES · distingue melhoria e respetiva negação');
  ok(/energía/.test(one('No es por mi jefe, estoy hecha polvo.')[0]) &&
    /ti/.test(one('Hoy no he tenido ni un minuto para mí.')[0]), 'ES · entende expressões correntes sobre cansaço e falta de tempo');
  ok(/abrazo/.test(one('Me vendría bien un abrazo.')[0]) && /viviendo tú/.test(one('Mi pareja está agotada.')[0]),
    'ES · distingue um pedido de colo de um relato sobre outra pessoa');
  ok(two('Solo quiero desahogarme.', 'Ya no quiero seguir hablando.')[1][1].includes('close'),
    'ES · permite terminar uma conversa de escuta');
  ok(/entendido/.test(one('No era eso.')[0]) && /repetido/.test(one('Ya te lo dije.')[0]),
    'ES · aceita correções e repetições sem insistir');
  ok(/bufanda/.test(one('¿Por qué llevas esa bufanda azul?')[0]) &&
    /vapor/.test(one('¿De dónde vienes?')[0]) && /virtual/.test(one('¿Eres una persona?')[0]) &&
    /fuera/.test(one('Solo tú me entiendes.')[0]), 'ES · preserva a história da Nuvem e identifica-se sem promover dependência');
  const jokes = two('Cuéntame un chiste.', 'Otro.');
  ok(jokes[0][0] !== jokes[1][0] && jokes.every(turn => turn[2] === 'happy'), 'ES · a segunda piada muda e continua em castelhano');
  ok(/opcional y local/.test(one('¿Guardas lo que escribo?')[0]) && /revisar/.test(one('¿Quién eres?')[0]),
    'ES · esclarece os limites da conversa e a revisão do ditado');
  ok(one('Guarda la siesta.')[1][0] === 'sleep' && one('Anota la merienda.')[1][0] === 'meal' &&
    one('¿Cómo sirvo calabacín?')[3] === 'catalog', 'ES · pedidos explícitos continuam a apontar para as opções corretas');
  ok(!one('No quiero guardar la cena.')[1].includes('meal') && !one('No quiero una idea.')[1].includes('idea'),
    'ES · uma recusa não oferece registos nem conselhos');
  const listen = es.session();
  listen.show('listen');
  const quiet = listen.hear('Hoy ha sido un día muy largo. MARCADOR_XYZ');
  ok(!/MARCADOR_XYZ/.test(quiet[0]) && !quiet[1].includes('idea') && /confianza/.test(listen.hear('Ahora dame una idea.')[0]),
    'ES · não repete o relato e só propõe a ideia a pedido');
  for (const message of ['Ayúdame a pensar, por favor.', 'Necesito ayuda con la lista de la compra', 'El mapa no se mueve', '¿Cómo pido ayuda?', 'Gracias por tu ayuda, Nube.']) {
    ok(!es.urgent(message) && !one(message)[1].includes('emergency'), 'ES · distingue pedidos comuns de um pedido de socorro');
  }
  for (const urgent of ['¡Nube, necesito ayuda!', '¡Ayúdame, por favor!', '¡Ayuda! Mi bebé no se mueve', 'Por favor, Nube, ayúdame ya', 'Necesitamos ayuda ahora mismo', 'Mi hija ha dejado de moverse', 'Mi niño ya no se mueve. Quiero abrir el diario.', 'Mi bebé no puede respirar en la guardería.', 'Quiero desahogarme, no quiero seguir viviendo.', 'No era eso, necesito ayuda urgente.']) {
    const turn = two('Solo quiero desahogarme.', urgent)[1];
    ok(turn[1].join() === 'emergency' && /112/.test(turn[0]), 'ES · emergência com prioridade sobre o tema e a escuta');
  }
  const health = two('Solo escúchame.', 'Mi hija tiene fiebre en la guardería.')[1];
  ok(/profesional sanitario/.test(health[0]) && health[1].join() === 'emergency', 'ES · a conversa não diagnostica');

  const p = chatPT();
  ok(/creche/.test(p('Voltei hoje ao trabalho. A reunião correu bem, mas custou deixar o meu filho na creche.')) &&
    /primeira manhã/.test(p('Foi a primeira manhã sem ele.')), 'PT · a primeira manhã separada não se reduz ao trabalho');
  const q = chatPT();
  q('Só preciso de desabafar, sem conselhos.');
  ok(/por ti/.test(q('Toda a gente pergunta pelo bebé. Ninguém perguntou como correu o meu dia.')), 'PT · o desabafo acolhe quem cuida');
  const r = chatPT();
  ok(/pensar em tudo/.test(r('Não estou triste. Estou é farta de decidir tudo sozinha.')) &&
    /jantar/.test(r('Não é por causa do trabalho. É ter de pensar no jantar outra vez.')), 'PT · entende a correção em vez de insistir na causa negada');
  const affirmed = 'É por causa do trabalho.', denied = 'Não é por causa do trabalho.';
  ok(nv.parse(affirmed, foods).mood === 'work' && nv.parse(denied, foods).mood !== 'work' &&
    !/trabalho/.test(chatPT()(denied)) && !/trabalho/.test(chatPT()('Não foi por causa da reunião.')),
    'PT · a causa expressa e a negada distinguem-se antes e depois do classificador');
  const f = chatPT();
  ok(/irmã/.test(f('Hoje a minha irmã trouxe o jantar e fiquei tão contente.')) &&
    /prato preferido/.test(f('Foi ela que se lembrou do meu prato preferido.')), 'PT · acompanha a alegria da pessoa que recebeu o gesto');
};


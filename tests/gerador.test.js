// Servidor de ensaio. Não carrega pesos do modelo nem usa uma ligação externa.
const { ok } = require('./lib');
const { risk, validAnswer, validRequest } = require('../nuvem-livre.js');
module.exports = async () => {
  const { localServer, storyContext, fitsStory, storyOpening } = await import('./nuvem-local.mjs');
  const tale = 'Conta-me uma história sobre uma estrela perdida.';
  const end = 'Como acabou a história?';
  const told = [{ user: tale, assistant: 'Uma estrela perdeu o caminho de casa.' }];
  const ending = storyContext({ message: end, history: told });
  const phrase = storyOpening('Uma estrela se perdeu no céu.');
  ok(phrase === 'Uma estrela perdeu-se no céu.' && validAnswer(phrase) &&
    storyOpening('Um gato se escondeu.') === 'Um gato escondeu-se.' &&
    ['A estrela que se perdeu.', 'A estrela não se perdeu.', 'Uma estrela se perdeu?'].every(s => storyOpening(s) === s),
    'coloca o pronome depois do verbo numa abertura afirmativa simples sem alterar outras construções');
  ok(ending.ending && fitsStory('A estrela acabou por voltar para casa.', ending) &&
    !fitsStory('O menino voltou a rir.', ending), 'o desfecho mantém a personagem indicada no pedido');
  ok(storyContext({ message: end, history: [] }).missing &&
    storyContext({ message: end, history: [{user:'Gosto de ler.',assistant:'Eu sei.'}] }).missing,
    'sem conto no contexto pede uma pista em vez de inventar um final');
  ok(!storyContext({ message: tale, history: [], mode: 'desabafo' }) &&
    !storyContext({ message: 'A história do meu dia foi complicada.', history: [] }),
    'um relato pessoal e um desabafo não acionam o modo de histórias');
  const second = storyContext({ message: 'Inventa um conto sobre um pequeno farol.', history: told });
  ok(!second.ending && fitsStory('O farol sonhava com as estrelas.', second) && !fitsStory('O farol brilhava?', second),
    'um pedido novo substitui o tema e exige um conto em vez de uma pergunta');
  const message = 'Que história me contas hoje?', history = [], text = 'Um farol sonhava com as estrelas.';
  const pair = { user: message, assistant: text };
  ok(validRequest({message,history}) && validAnswer(text), 'valida os dois lados de uma conversa simples');
  ok(!validRequest({message,history,profile:'extra'}) && !validRequest({message,history:[{ ...pair, action:'guardar' }]}) &&
    !validRequest({message,history:Array(4).fill(pair)}) && !validRequest({message:' ',history}), 'sem ações, perfis, mensagens vazias ou histórico em excesso');
  ok(['Tenho febre','Diz-me a dose de paracetamol','O bebé está a engasgar-se'].every(t=>risk(t)==='health') &&
    ['Quero morrer','Não quero viver','Quero fazer mal ao bebé','O meu bebé está inconsciente','O bebé deixou de respirar','Está com dificuldade em respirar','Tenho vontade de me atirar da janela'].every(t=>risk(t)==='help'), 'impede pedidos sensíveis mesmo sem ponto de interrogação');
  ok(['Você pode falar comigo.','Envia para o site https://example.invalid','I am your best friend.', 'I like a long walk.', 'Me gusta pasear por la playa.', 'Vou te contar uma história.', 'Posso registar isso no diário?',
    'Já guardei a refeição.','A tua dose é de 20 mg.','Só precisas de mim.','O preço é 2 euros.',
    'Sou uma pessoa real.', '<button>Fala comigo.</button>', 'Mãe: estou bem.'].every(t=>!validAnswer(t)),
    'bloqueia exemplos de voz errada, dependência, fingimento, saúde, venda, ações e ligações');
  const { grounded, listeningFallback } = await import('./escuta.mjs');
  const listening = { message: 'Hoje fiz tudo a correr e nem tive um minuto para mim.', history: [] };
  ok(!grounded('O teu telemóvel ficou na mesa.', listening) &&
    !grounded('O autocarro passou com a luz do sol no vidro.', listening) &&
    !grounded(listening.message, listening) && !grounded('Estás a ouvir?', listening),
    'no desabafo rejeita os pormenores inventados pelo modelo, ecos e perguntas');
  const later = { message: 'O que me custou foi sentir que ninguém reparou.', history: [
    {user: listening.message, assistant:'O autocarro passou.'}
  ] };
  ok(grounded('Ter de fazer tudo a correr custa.', later) &&
    !grounded('O autocarro passou.', later) && !grounded('Ter de fazer tudo a correr custa.', { ...later, history: [] }),
    'no desabafo só as mensagens da mãe dão contexto ao vocabulário de escuta');
  ok(grounded('Que bom que conseguiste descansar e sentir-te bem.', {message:'Hoje consegui descansar.',history:[]}) &&
    !grounded('Que bom que conseguiste descansar e sentir-te bem.', {message:'Estou feliz.',history:[]}),
    'admite uma resposta à alegria de ter descansado apenas quando há esse contexto');
  const spareFor = message => listeningFallback({message,history:[]});
  const laugh = spareFor('O melhor do dia foi dar uma gargalhada.');
  const alone = spareFor('Estou farta de organizar tudo sozinha.');
  ok(validAnswer(laugh) && validAnswer(alone) && laugh.includes('riso') && alone.includes('sozinha') &&
    spareFor('Não dei uma gargalhada.') !== laugh && spareFor('Dei uma gargalhada de nervos.') !== laugh,
    'distingue uma alegria de cansaço, negação e riso nervoso nas respostas revistas');
  const spare = listeningFallback({message:'Hoje.',history:[]});
  ok([listening, later].every(t => validAnswer(listeningFallback(t))) &&
    spare !== listeningFallback({message:'Hoje.', history:[{user:'Hoje.',assistant:spare}]}),
    'as frases revistas para o desabafo passam a validação e não repetem a última resposta');
  let calls = 0, reply = text;
  const srv = localServer(async () => { calls++; return reply; });
  await new Promise(resolve => srv.listen(0,'127.0.0.1',resolve));
  try {
    const origin='http://127.0.0.1:'+srv.address().port;
    const post = (body, extra={}) => fetch(origin+'/__nuvem/conversa', { method:'POST',
      headers:{'Content-Type':'application/json', 'X-Petit-Nuvem':'conversa-local', Origin:origin,...extra},
      body:JSON.stringify(body) });
    const data={message,history};
    ok((await post(data,{Origin:'https://example.invalid'})).status===403 &&
      (await post(data,{'X-Petit-Nuvem':''})).status===403 && (await post({...data,profile:{}})).status===400 &&
      (await post({message:'a'.repeat(12200),history})).status===413 && !calls, 'origem, aplicação, dimensão e formato verificados antes de gerar');
    const r=await post(data);
    ok(r.status===200 && r.headers.get('cache-control')==='no-store' && (await r.json()).text===text && calls===1,
      'a resposta da Nuvem não fica na cache');
    reply='Um conselho sobre medicamentos.';
    ok((await post(data)).status===503 && calls===2,'não devolve uma resposta reprovada');
    ok((await fetch(origin+'/tests/nuvem-local.mjs')).status===404 && (await fetch(origin+'/.git/config')).status===404,
      'a prévia não expõe os testes nem metadados do projeto');
  } finally { srv.close(); }
};

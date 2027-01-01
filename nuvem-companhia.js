// Companhia em PT-PT. Classificação por exemplos e escolha entre falas da Zara.
// Sem acesso ao diário, microfone, rede ou armazenamento. Os exemplos são fictícios.
(() => {
  'use strict';
  const NV = window.DiaryNuvem;
  if (!NV) return;
  const clean = text => NV.norm(text).replace(/[- ]+/g, ' ').trim();
  const examples = {
    tired: 'cansada|estou de rastos|não tenho energia|estou mesmo exausta|estou ko|estou no limite das forças|esgotada|estou feita num oito|só me apetece deitar|foi um dia puxado|hoje foi um dia daqueles|não parei um segundo|já nem me aguento em pé|sinto que não tenho tempo para mim|hoje não tive um minuto para mim|preciso de descansar|não consigo dar conta de tudo',
    night: 'passei a noite em branco|não preguei olho|não consegui dormir nada|acordei de hora a hora|ele acordou imensas vezes|foi uma noite péssima|dormi duas horas|hoje mal dormi|acordou a noite toda|a noite foi complicada|estive a pé a noite inteira|passei a noite acordada|não dormimos nada',
    work: 'voltei ao trabalho|é por causa do trabalho|reuniões o dia todo|saí tarde do escritório|hoje foi o meu chefe|tive um dia complicado no emprego|cheguei agora do turno|estou a trabalhar e a cuidar do bebé|foi um dia cheio de trabalho|tenho muito que fazer no emprego',
    lonely: 'sinto-me sozinha|sinto-me isolada|ninguém me compreende|não tenho com quem falar|passo o dia sem falar com ninguém|estou sempre só com o bebé|tenho saudades das minhas amigas|sinto falta de conversar com alguém|sinto-me invisível|estou sozinha nisto|sinto-me um bocadinho só|toda a gente se esqueceu de mim|ninguém me pergunta como estou',
    guilt: 'sou uma péssima mãe|sinto que estou a falhar|acho que falhei|não sou suficientemente boa|sinto que a culpa é minha|tenho medo de ser má mãe|sinto-me culpada|parece que faço tudo mal|acho que não estou à altura|estou sempre a comparar-me|será que sou uma boa mãe',
    anxious: 'estou preocupada|estou nervosa|estou ansiosa|mal consigo desligar|não consigo parar de pensar|tenho a cabeça a mil|é tanta coisa ao mesmo tempo|não sei por onde começar|tudo me preocupa|parece que vou explodir|tenho medo de falhar|a minha cabeça não para',
    sad: 'hoje estou triste|tenho vontade de chorar|estou em baixo|foi horrível|sinto um vazio|não estou nada bem|tive um dia péssimo|hoje está a custar-me muito|só me apetece chorar|foi um dia pesado|sinto-me perdida|hoje está a ser muito duro|nada correu como eu queria|está tudo a correr mal|hoje não está a ser fácil|não sei o que sinto',
    better: 'já estou melhor|sinto-me mais calma|estou mais tranquila|já passou|já me sinto mais leve|fez-me bem falar contigo|isto ajudou|agora estou bem|já me sinto melhor|já estou mais animada|afinal o dia até correu bem|hoje foi um dia bom',
    proud: 'hoje foi incrível|estou tão feliz|conseguimos finalmente|que alegria|tive uma pequena vitória|o meu bebé fez uma coisa nova|correu mesmo muito bem|tenho uma novidade boa|estou tão orgulhosa|hoje foi especial|tenho boas notícias|foi a primeira vez que aconteceu',
    comfort: 'só preciso de um abraço|preciso de colo|queria um abraço|abraça-me|dá-me um miminho|fica aqui um bocadinho|faz-me um bocadinho de companhia|fica comigo|não sei explicar|nem sei como dizer isto|precisava de carinho',
    pause: 'preciso de uma pausa|preciso de parar um pouco|preciso de respirar|tenho uns minutos para mim|queria descansar um bocadinho|apetece-me parar|preciso de um momento',
    sharing: 'sabes o que aconteceu|tenho uma coisa para te contar|posso falar contigo|precisava de falar com alguém|preciso de conversar|vamos conversar um bocadinho|quero conversar|preciso de companhia|ouve-me um bocadinho|quero contar-te uma coisa|posso contar-te como foi o meu dia'
  };
  // Vizinhos mais próximos com TF-IDF. Palavras e fragmentos curtos permitem
  // reconhecer variações. Pouca evidência ou duas leituras próximas → abster.
  let model;
  const features = sentence => {
    const keys = new Map(), add = (k, n) => keys.set(k, n);
    for (const word of sentence.split(' ')) {
      if (/^(a|o|os|as|e|do|da|no|na|um|uma|que|de|em|com|eu|me|te|estou|hoje|mesmo|muito|tao|para|tenho|foi|por|se|isso|isto|mais|como|tu|meu|minha)$/.test(word)) continue;
      add(word, 1);
      if (word.length >= 5) for (let i = 0; i + 3 <= word.length; i++) add('#' + word.slice(i, i + 3), .34);
    }
    return keys;
  };
  const fit = () => {
    const docs = [], df = new Map();
    for (const [label, rows] of Object.entries(examples)) for (const row of rows.split('|')) {
      const keys = features(clean(row));
      for (const k of keys.keys()) df.set(k, (df.get(k) || 0) + 1);
      docs.push({ label, keys });
    }
    const unit = vector => {
      let sum = 0;
      for (const [k, n] of vector) {
        const w = n * (1 + Math.log((docs.length + 1) / (1 + (df.get(k) || 0))));
        vector.set(k, w); sum += w * w;
      }
      for (const [k, n] of vector) vector.set(k, n / Math.sqrt(sum));
      return vector;
    };
    docs.forEach(d => unit(d.keys));
    return sentence => {
      const x = unit(features(sentence)), scores = new Map();
      for (const { label, keys } of docs) {
        let sim = 0;
        for (const [k, w] of keys) sim += w * (x.get(k) || 0);
        if (sim > (scores.get(label) || 0)) scores.set(label, sim);
      }
      const [best, next] = [...scores].sort((a, b) => b[1] - a[1]);
      return best && best[1] >= .49 && best[1] - (next?.[1] || 0) >= .08 ? best[0] : '';
    };
  };
  const phrases = new Map();
  const index = o => {
    if (typeof o === 'string') {
      const id = NV.clip(o);
      if (id) phrases.set(id, o);
    } else if (o && typeof o === 'object') Object.values(o).forEach(index);
  };
  index(NV.PHRASES);
  // Continuações revistas, só em balão até haver uma gravação correspondente.
  // Os nomes das respostas são fixos. Não se interpola nem se retém o relato.
  const written = {
    ...NV.PHRASES.company,
    night: 'Depois de uma noite assim, até começar o dia custa.',
    nightAgain: 'Parece que te faltou uma noite de descanso, daquelas em que se dorme de seguida.',
    nightMore: 'Mais uma noite assim… Custa começar outro dia sem ter recuperado do anterior.',
    nightAsk: 'O que te custou mais esta noite?',
    work: 'Então foi o trabalho que te pesou hoje.',
    workAgain: 'Às vezes o dia de trabalho continua a dar voltas na cabeça.',
    workMore: 'O trabalho a pesar outra vez… É muito para levar de um dia para o outro.',
    workAsk: 'Que parte do trabalho te tem custado mais?',
    timeMore: 'Mais um dia sem um bocadinho só para ti. Faz falta esse tempo.',
    timeAsk: 'Se tivesses agora um bocadinho só para ti, o que te apetecia fazer?',
    unseenMore: 'Outra vez sem ninguém reparar no teu esforço. Isso custa.',
    unseenAsk: 'Em que é que gostavas que alguém tivesse reparado?',
    carryingMore: 'E lá estás tu outra vez a ter de pensar em tudo.',
    carryingAsk: 'O que te fazia mais diferença poder dividir com alguém?',
    lonelyMore: 'Quando isso se repete, até uma conversa de dois minutos faz falta.',
    lonelyAsk: 'Em que altura do dia sentes mais falta de companhia?',
    tiredMore: 'O cansaço vai-se acumulando. Um dia assim já custa, quanto mais vários.',
    tiredAsk: 'Em que altura do dia sentiste mais esse cansaço?',
    lowMore: 'Essa tristeza tem voltado. Obrigada por me dizeres.',
    lowAsk: 'O que te está a custar mais neste momento?',
    worryAgain: 'Custa encontrar um bocadinho de sossego com tanta coisa na cabeça.',
    worryAsk: 'Qual é a preocupação que te tem ocupado mais a cabeça?',
    ask: 'Por onde te apetecia começar?',
    idea: 'Uma ideia pequenina, se te fizer sentido. Há alguma coisa de hoje que possa ficar para amanhã?',
    needTime: 'Não tens de encontrar as palavras todas agora.',
    already: 'Percebi. Não precisas de repetir.',
    listeningAgain: 'Estou a ouvir-te. Sem perguntas nem conselhos.',
    stillHere: 'Sim, estou a ouvir o que me contas.',
    quietHello: 'Olá. Estou por aqui, de cachecol posto, a ouvir-te.',
    pauseQuiet: 'Podemos ficar aqui um bocadinho em silêncio.'
  };
  const subjects = new Set(['night','work','time','unseen','carrying','lonely','tired','low','worry']);
  const shortReply = /^(?:(?:sim|pois) )?(?:isso|isso mesmo|e isso|(?:e|foi) (?:mesmo )?isso(?: mesmo)?|exatamente|tal e qual|pois e|pois|foi por isso|e por isso|continua igual|na mesma)$/;
  const recurring = /^(?:e )?(?:outra vez|de novo|ja ontem|(?:ontem|hoje|esta noite|na noite passada) (?:tambem|foi igual|foi o mesmo)|tambem (?:ontem|hoje)|foi (?:igual|o mesmo|a mesma coisa)|(?:e )?sempre (?:assim|a mesma coisa)|todos os dias|todas as noites)$/;
  const question = /^(?:agora )?(?:ja )?(?:podes (?:perguntar|fazer(?: me)? (?:uma |outra )?pergunta)|faz(?: me)? (?:uma |outra )?pergunta|pergunta me (?:alguma coisa|como estou|como foi o meu dia)|pergunta outra coisa)$/;
  const idea = /^(?:agora )?(?:ja )?(?:(?:podes )?dar? me (?:uma ideia|uma sugestao|um conselho)|(?:quero|preciso de) (?:uma ideia|uma sugestao|um conselho))$/;
  const writtenId = new Map(Object.entries(written).map(([id, text]) => [text, id]));

  // Perguntas dirigidas à personagem. Uma pergunta sobre outra pessoa ou
  // uma história que mencione o cachecol não deve interromper o assunto.
  const about = [
    ['scarf', /^(?:porque (?:e que )?(?:usas|tens|trazes) (?:um |esse |o teu |o )?cachecol(?: azul)?|para que serve o teu cachecol)$/],
    ['blue', /^(?:qual (?:e )?a tua cor (?:preferida|favorita)|de que cor gostas mais)$/],
    ['origin', /^(?:de onde (?:vens|vieste)|como (?:nasceste|apareceste)|qual (?:e )?a tua historia)$/],
    ['laugh', /^(?:o que (?:e que )?te faz rir|do que (?:e que )?te ris)$/],
    ['digital', /^(?:es (?:uma )?(?:inteligencia artificial|ia)|es mesmo (?:uma pessoa|real))$/],
    ['family', /^(?:tu )?tens (?:filh[oa]s?|um bebe|familia|uma familia)$/],
    ['feelings', /^(?:tu )?(?:tens (?:sentimentos|emocoes|saudades de mim|saudades minhas)|sentes (?:alguma coisa|saudades(?: minhas)?)|ficas triste|tambem choras)$/],
    ['bond', /^(?:es (?:a )?minha unica amiga|so tu me (?:compreendes|entendes|ouves)|so (?:te )?tenho a ti|nao preciso de mais ninguem alem de ti)$/]
  ];
  // Reconhecer o sentido da frase inteira antes de procurar palavras soltas.
  // Só usamos padrões específicos. Fora deles mantêm-se a conversa livre e
  // o classificador por exemplos, sem acrescentar dados ao perfil.
  const feeling = s => {
    if (/^(?:a minha |o meu |a |o )?(?:amig[ao]|irmao?|mae|pai|bebe|filh[oa]|marido|mulher|ele|ela)\b/.test(s)) {
      return /\b(?:esta|anda|sente se) (?:muito |tao )?(?:triste|em baixo|cansad[oa]|exaust[oa]|sozinh[oa])$/.test(s) ? 'other' : '';
    }
    if (/\b(?:ri me|rir|riso|gargalhada|sorri|sorriso)\b.*\b(?:nervos\w*|para nao chorar|de aflicao)\b/.test(s)) return 'nerves';
    if (/\b(?:fingi|finjo|fiz de conta)\b.*\b(?:bem|feliz|contente|estava)\b/.test(s)) return 'hidden';
    const now = s.split(/\b(?:mas|agora|afinal) /).at(-1);
    if (/\b(?:nao (?:estou|me sinto) (?:nada |muito )?(?:melhor|mais (?:leve|calm[oa]))|nao (?:passou|melhorei)|ainda (?:me )?custa|continuo na mesma)(?: ainda)?$/.test(now)) return 'still';
    if (/^(?:(?:ja )?(?:estou|sinto me|me sinto) (?:muito |bem )?melhor|ja nao (?:me sinto|estou) (?:tao )?(?:sozinh[ao]|cansad[ao]|triste|ansios[ao]))$/.test(now) && s !== 'ja estou melhor') return 'relief';
    // Em «não estou triste, estou só cansado» vale a correção, não o termo negado.
    const correction = s.match(/\bnao (?:estou|me sinto|e|era) (?:nada |muito )?(?:triste|bem|feliz|contente|cansad[ao]|exaust[ao]|sozinh[ao]|ansios[ao]) (?:mas )?(?:estou|sinto me|e|era) (?:so |mesmo |apenas |muito )?(.+)$/);
    if (correction) {
      const current = correction[1];
      if (/^(?:cansad[ao]|exaust[ao])$/.test(current)) return 'tired';
      if (/^(?:triste|em baixo)$/.test(current)) return 'low';
      if (/^sozinh[ao]$/.test(current)) return 'lonely';
      if (/^(?:ansios[ao]|preocupad[ao])$/.test(current)) return 'worry';
    }
    if (/^(?:(?:hoje|e|mas|ontem) )?(?:ninguem (?:reparou|repara|notou|nota|viu|ve)(?: em mim| no que (?:fiz|faco)| o que (?:fiz|faco))?|(?:sinto me|sou) invisivel)$/.test(s)) return 'unseen';
    if (/\b(?:ninguem (?:me )?(?:pergunta|perguntou)|alguem (?:me )?(?:perguntasse|perguntar)) (?:por mim|como (?:eu )?(?:estou|estava))$/.test(s)) return 'askMe';
    if (/^(?:(?:hoje|ontem) )?(?:nao tive|nem tive) (?:sequer )?(?:um minuto|um momento|tempo) (?:so )?para mim$/.test(s) ||
        /\b(?:saudades de ter|falta de ter|queria ter) (?:mais )?tempo para mim$/.test(s)) return 'time';
    if (/\b(?:saudades|falta) de quem (?:eu )?era\b/.test(s)) return 'miss';
    if (/\b(?:tratar de|fazer|organizar|pensar em|gerir|carregar|planear) tudo (?:sozinh[ao]|sem ajuda)$/.test(s)) {
      if (/\bnao (?:quero|queria|gostava de)\b/.test(s)) return 'share';
      if (!/\b(?:nao|nunca)\b/.test(s)) return 'carrying';
    }
    if (/\b(?:sou (?:um )?(?:pessimo|mau) pai|sou (?:um )?pai horrivel|nao sou (?:um )?bom pai|estou a falhar como pai)$/.test(s)) return 'parent';
    if (/^(?:hoje )?nao (?:estou|me sinto) (?:assim |tao )?(?:cansad[ao]|ansios[ao]|triste|sozinh[ao]|exaust[ao])$/.test(s)) return 'hear';
    if (/^(?:hoje )?nao (?:estou|me sinto) (?:nada |la |muito )?(?:feliz|contente)$/.test(s)) return 'low';
    if (/\b(?:nao|nunca|nem|sem)\b/.test(s)) return '';
    const glad = /\b(?:feliz|contente|alegria|orgulhos[oa])\b/.test(s);
    if (glad && /\b(?:cansad[oa]|exaust[oa]|esgotad[oa]|de rastos)\b/.test(s)) return 'mixed';
    if (glad && /\btriste(?:za)?\b/.test(s)) return 'bittersweet';
    if (/\b(?:chorar|chorei|lagrimas) de (?:alegria|felicidade)$/.test(s)) return 'tears';
    if (/\b(?:ri me (?:tanto|imenso)|fartei me de rir|dei uma gargalhada|consegui rir)(?: hoje)?$/.test(s)) return 'smile';
    if (/\b(?:tenho boas noticias|tenho uma novidade boa)$/.test(s)) return 'news';
    if (/\b(?:pequena vitoria|consegui (?:finalmente )?(?:tomar o cafe quente|ler umas paginas|voltar a (?:pintar|desenhar)|sair de casa|acabar o livro))$/.test(s)) return 'win';
    if (/^(?:so )?(?:preciso de|queria|quero|precisava de|apetecia me) (?:um (?:abraco|miminho)|colo)$/.test(s)) return 'comfort';
    if (/\b(?:culpado|a falhar como pai)$/.test(s)) return 'guilt';
    if (/\b(?:cansado|esgotado|exausto|de rastos)$/.test(s)) return 'tired';
    if (/\bsozinho(?: nisto)?$/.test(s)) return 'lonely';
    if (/\b(?:ansioso|preocupado|nervoso)$/.test(s)) return 'worry';
    return '';
  };

  // Ordem editorial das gravações. Uma nova volta dá preferência às falas
  // que ainda não apareceram nos últimos turnos.
  const lines = {
    tired: 'tired-6 checkin-cansada tired-5 daily-11 tired-2',
    night: 'tired-6 checkin-cansada tired-5', work: 'daily-14 work-4 work-3',
    lonely: 'lonely-3 lonely-2 checkin-colo sad-1', guilt: 'guilt-1 daily-12 guilt-3 daily-5',
    anxious: 'anxious-2 anxious-3 daily-15', sad: 'sad-1 sad-3 sad-2 checkin-colo',
    comfort: 'checkin-colo breath-done tired-6', pause: 'tired-6 pausa-2 daily-11',
    better: 'checkin-bem ok-1 gratidao-1', proud: 'proud-2 checkin-bem ok-2',
    sharing: 'listening daily-13 daily-18', listening: 'listening breath-done',
    welcome: 'chat-hello-1 daily-13 greet-day-1', joke: 'chat-joke-1 chat-joke-2',
    morning: 'chat-morning-1 greet-morning-2', afternoon: 'chat-afternoon-2 chat-afternoon-1',
    real: 'chat-real-1', heard: 'gratidao-1 checkin-colo breath-done',
    continuing: 'breath-done listening gratidao-1', slept: 'chat-babysleep-1 chat-babysleep-2',
    happy: 'ok-2 ok-1 checkin-bem', invite: 'daily-13 greet-day-1',
    change: 'chat-bored-1 greet-day-1', question: 'greet-day-1 daily-13 chat-afternoon-2',
    refuse: 'refusal-2 recusa-2', together: 'checkin-colo sad-3 lonely-3',
    how: 'chat-howareyou-1 chat-howareyou-2'
  };
  const warm = new Set(['better', 'proud', 'welcome', 'morning', 'afternoon', 'happy', 'joke', 'how', 'slept']);
  const empathic = new Set(['tired', 'night', 'work', 'lonely', 'guilt', 'anxious', 'sad', 'comfort', 'pause', 'together']);
  const escape = /^(?:sair do desabafo|sai do desabafo|termina o desabafo|chega de desabafar|(?:vamos )?voltar? (?:ao diario|a conversa|a conversa normal)|ja podes registar|quero voltar ao diario)$/;
  const privateStart = /^(?:(?:eu )?(?:so )?(?:quero|preciso de|queria|posso|vamos) (?:so )?desabafar\b|(?:so )?desabafar$|(?:so )?(?:ouve me|escuta me)(?: so)?(?: um bocadinho)?$|(?:nao quero (?:conselhos|solucoes|que guardes nada|registar nada)|so (?:quero que me oucas|queria que me ouvisses)|sem conselhos|sem guardar nada)\b)/;
  const control = text => {
    const s = clean(text).replace(/^nuvem /, '').replace(/ por favor$/, '');
    if (/^(?:nao (?:me des conselhos|quero (?:mais )?perguntas|(?:me )?facas perguntas|me perguntes (?:mais )?nada)|sem perguntas|(?:eu )?(?:agora )?(?:so )?(?:quero|preciso de) (?:so )?(?:que (?:so )?me (?:oucas|escutes)|ser ouvid[oa])|(?:podes )?so (?:ouvir|escutar) me)$/.test(s)) return 'private';
    if (privateStart.test(s)) return 'private';
    if (escape.test(s)) return 'resume';
    if (/^(?:esquece (?:o que (?:te )?disse|esta conversa|este desabafo)|limpa esta conversa)$/.test(s)) return 'forget';
    if (/^(?:(?:podes )?(?:liga|ligar|ativa|ativar) (?:a tua voz|o som|a voz)|quero ouvir te|fala em voz alta|responde (?:por voz|em voz alta)|quero ouvir a tua voz|so por voz)$/.test(s)) return 'sound';
    if (/^(?:(?:desliga|desligar|desativa) (?:a tua voz|o som|a voz)|responde so por escrito)$/.test(s)) return 'mute';
    if (/^(?:para de falar|silencio|fica calada|chiu|cala te|quero ficar em silencio|nao quero (?:mais )?falar(?: agora| mais)?|nao me oucas mais|desliga o microfone|para de escutar|podemos parar por aqui)$/.test(s)) return 'hush';
    if (/^(?:adeus|xau|ate logo|ate amanha|ate ja|obrigada e ate logo|obrigada ate amanha)$/.test(s)) return 'bye';
    if (/^(?:vamos respirar(?: juntas)?|respira comigo|quero respirar(?: contigo)?|faz uma pausa comigo)$/.test(s)) return 'breath';
    return '';
  };
  // Contexto efémero por conversa. Só ficam etiquetas e IDs, nunca palavras da mãe.
  const create = () => {
    let topic = '', recent = [], last = '', expected = '', privateMode = false, listenOnly = false, expiry = 0;
    const reset = () => { topic = last = expected = ''; recent = []; expiry = 0; };
    const remember = (id, text) => {
      // A escolha da próxima resposta usa a mesma chave com e sem gravação.
      // Os restantes diálogos (por exemplo chat-joke-1) mantêm o ID do ficheiro.
      id = writtenId.get(phrases.get(id) || text) || id;
      // Uma resposta de outra via (cartão, guia, Caderno…) termina o assunto.
      if (!id || (id !== expected && id !== last)) topic = '';
      expected = '';
      last = id || '';
      if (id) recent = [id, ...recent.filter(k => k !== id)].slice(0, 7);
      expiry = Date.now() + (privateMode ? 90000 : 300000);
    };
    const choose = pool => pool.find(k => !recent.includes(k)) || recent.slice().reverse().find(k => pool.includes(k));
    const answer = (key, fixed = '') => {
      const pool = (fixed || lines[key] || '').split(' ').filter(id => phrases.has(id) && NV.canPlay(id));
      const explicit = ['joke', 'question'].includes(key);
      const available = pool.filter(id => explicit || !phrases.get(id).includes('?') || (!privateMode && !recent.includes(id)));
      if (!available.length && pool.length) return reply('hear');
      const id = choose(available);
      if (!id) return null;
      expected = id;
      if (empathic.has(key) || warm.has(key)) topic = ({ sad: 'low', anxious: 'worry' })[key] || key;
      else if (!['listening','continuing','heard'].includes(key)) topic = '';
      return { text: phrases.get(id), mood: warm.has(key) ? 'happy' : empathic.has(key) ? 'care' : 'idle',
        joy: key === 'joke' ? 'rir' : ['proud', 'wow'].includes(key) ? 'palmas' : empathic.has(key) ? 'abracar' : '' };
    };
    const setPrivate = value => { reset(); privateMode = value; listenOnly = false; };
    const listen = () => { listenOnly = true; return reply('listeningAgain').text; };
    // Os dois modos partilham a leitura. No desabafo a resposta não faz
    // perguntas nem sugere uma tarefa a quem pediu para ser ouvido.
    const notice = (text, r) => {
      if (Date.now() > expiry) reset();
      if (r.mood === 'help' || r.doubt?.kind === 'health' || r.reaction || r.cmd || r.journal ||
          r.items.length || r.chat === 'repeat') return '';
      const s = clean(text).replace(/^(?:(?:ola|oh) )?nuvem /, '').replace(/ por favor$/, '');
      if (/^(?:muda de assunto|(?:vamos|quero|prefiro) (?:mudar de assunto|falar (?:de outra coisa|doutra coisa))|outra conversa|nao quero (?:falar|continuar a falar) (?:disso|sobre isso|de trabalho|do trabalho))$/.test(s)) return 'change';
      if (/^(?:nao )?(?:nao (?:foi|era|e) (?:nada |bem )?d?isso|percebeste mal|entendeste mal|nao (?:me )?(?:percebeste|entendeste)(?: bem)?|nao era isso que (?:eu )?queria dizer)$/.test(s)) return 'missed';
      if (/^(?:ja (?:me )?(?:disseste|perguntaste) isso|estas a repetir te|outra vez a mesma coisa|nao te repitas)$/.test(s)) return 'repeated';
      if (/^(?:isso )?ja (?:te )?(?:disse|contei|respondi)(?: isso| a isso)?$/.test(s)) return 'already';
      // Distinguir o pedido de escuta, a correção e a origem do cansaço.
      // "Jantar" num desabafo não é uma ordem para abrir o plano.
      if (/\b(?:cansad[oa]|fart[oa]|saturad[oa]) de (?:ter de )?(?:decidir|escolher|planear) tudo (?:sozinh[oa]|sem ajuda)\b/.test(s) &&
          !/\bnao (?:estou|ando) (?:cansad[oa]|fart[oa]|saturad[oa])\b/.test(s)) return 'carrying';
      if (/\b(?:ter de|tenho de|custa me|fart[oa] de) (?:pensar (?:outra vez )?no|decidir|escolher) (?:o )?jantar\b/.test(s) &&
          !/\bnao (?:tenho de|custa me)\b/.test(s)) return 'dinnerLoad';
      if (r.mood !== 'work' && /\bnao (?:(?:e|era|foi) (?:por causa )?(?:d?[oa]|pel[oa])|tem a ver com [oa]) (?:meu |minha )?(?:trabalho|emprego|chefe|turno|reuniao)\b/.test(s)) {
        return ({ tired: 'tired', sad: 'low', anxious: 'worry', lonely: 'lonely' })[r.mood] || 'missed';
      }
      if (/\bninguem (?:me )?(?:pergunta|perguntou) (?:como (?:correu|foi)|pelo) (?:o )?meu dia\b/.test(s)) return 'askMe';
      if (/\breuniao correu (?:muito )?bem\b/.test(s) && /\bcustou (?:deixar|despedir)\b.*\bcreche\b/.test(s) && !/\bnao\b/.test(s)) return 'nursery';
      if (topic === 'nursery' && /\bprimeir[oa] (?:manha|tarde|dia|vez) (?:sem (?:ele|ela)|em separado|separad[oa]s)\b/.test(s)) return 'nurseryFirst';
      if (/\bminha irma\b.*\b(?:trouxe|fez|preparou|levou)\b/.test(s) && /\b(?:contente|feliz|alegria|adorei)\b/.test(s) && !/\bnao\b/.test(s)) return 'sister';
      if (topic === 'sister' && /\b(?:lembrou|acertou|fez|trouxe)\b.*\b(?:prato|comida) (?:preferid[oa]|favorit[oa])\b/.test(s) && !/\bnao\b/.test(s)) return 'favourite';
      const self = about.find(([, re]) => re.test(s.replace(/^e /, '')));
      if (self) return self[0];
      if (/^(?:(?:conta|diz)(?: me)? )?(?:uma )?piada (?:sobre|com|do) (?:o |teu |o teu )?cachecol$/.test(s)) return 'wool';
      if (/^(?:mais uma|outra|(?:diz|conta)(?: me)? outra|quero outra)(?: piada)?(?: mas sem (?:repetir|repetires)(?: essa| a mesma)?)?$/.test(s) &&
          (/^chat-joke-/.test(last) || ['wool','drizzle','break'].includes(last))) {
        if (last === 'chat-joke-1') return 'joke';
        return last === 'chat-joke-2' ? 'wool' : last === 'wool' ? 'drizzle' : 'break';
      }
      if (/\b(?:disse (?:papa|mama|ola) pela primeira vez|disse a primeira palavra|disse a sua primeira palavra)$/.test(s) && !/\bnao\b/.test(s)) return 'words';
      if (/^(?:so )?(?:precisava|queria) (?:de )?(?:dizer|contar) (?:isso|isto)$/.test(s)) return 'listeningOnly';
      if (/^(?:so )?(?:preciso de|quero) companhia (?:mas |e )?nao (?:me apetece|quero) (?:conversar|falar)$/.test(s)) return 'together';
      if (/^nao (?:quero|preciso de) (?:uma |outra )?piada$/.test(s)) return 'next';
      if (r.chatFirst || r.chat === 'joke' || r.chat === 'sing') return '';
      // Uma resposta curta só tem um referente se a pessoa acabou de o dar.
      // Uma pergunta ou ideia pedida não sai do desabafo nem ativa o diário.
      if (privateMode || subjects.has(topic)) {
        if (question.test(s)) return 'ask';
        if (idea.test(s) || (subjects.has(topic) && /^(?:o )?que (?:e que )?(?:posso fazer|faco)$/.test(s))) return 'idea';
        if (/^(?:mas |e )?(?:nao sei|nem sei|nao sei bem|nem sei explicar|nao consigo explicar|nao sei como dizer)$/.test(s)) return 'needTime';
        if (/^(?:estas ai|estas a ouvir(?: me)?|ouves me|posso continuar)$/.test(s)) return 'stillHere';
      }
      if (subjects.has(topic)) {
        if (recurring.test(s) && written[topic + 'More']) return topic + 'More';
        if (shortReply.test(s)) return topic;
      }
      if (/^(?:(?:e|era|foi) )?(?:por causa d)?(?:(?:o )?(?:trabalho|chefe|emprego|turno)|a reuniao)(?: outra vez)?$/.test(s)) return 'work';
      if (/^(?:(?:e|era|foi) )?(?:por causa d)?a noite(?: outra vez)?$/.test(s) && (privateMode || subjects.has(topic))) return 'night';
      if (/^(?:(?:hoje|esta noite) )?(?:nao dormi (?:nada|quase nada)|dormi (?:mal|pouco|(?:uma hora|duas horas|tres horas))|mal dormi|(?:ele |ela |o bebe )?acordou (?:outra vez|muitas vezes|varias vezes|de hora a hora))$/.test(s)) return 'night';
      if (/^(?:sim |pois )?(?:isso|e isso|(?:e|foi) mesmo isso|exatamente|tal e qual|tambem|continua igual|nem por isso|mais ou menos|na mesma)$/.test(s) && written[topic]) {
        return ['unseen','time','carrying','tired','low','lonely','comfort','still','mixed','bittersweet','miss','askMe'].includes(topic) ? topic : 'hear';
      }
      if (topic === 'mixed' && /^(?:as duas|ambas|as duas coisas)(?: ao mesmo tempo)?$/.test(s.replace(/^e /, ''))) return 'mixedQuiet';
      if (/^(?:a |o )?(?:alegria|cansaco)$/.test(s) && topic === 'mixed') return s.endsWith('alegria') ? 'happy' : 'tired';
      if (/^(?:foi |era )?(?:de |dos )?nervos$/.test(s) && topic === 'smile') return 'nerves';
      if (/^(?:ainda |hoje )?nao (?:quero|preciso de) (?:uma piada|um abraco|falar disso|conselhos)$/.test(s)) return 'hear';
      const key = feeling(s);
      if (key) return key;
      if (privateMode && !r.chat && !/\bnao\b/.test(s) && ['guilt','anxious','tired','work','sad'].includes(r.mood))
        return ({ guilt: 'guilt', anxious: 'worry', tired: 'tired', work: 'work', sad: 'low' })[r.mood];
      return '';
    };
    const reply = key => {
      if (key === 'joke') return answer(key);
      if (['change','missed'].includes(key)) {
        topic = '';
        recent = recent.filter(id => id === key || id === key + 'Quiet');
      }
      if (['change','ask','idea'].includes(key)) listenOnly = false;
      const keep = ['already','repeated','needTime','ask','idea','listeningAgain','stillHere','hear','here'].includes(key) || key === topic + 'More';
      const quiet = privateMode || last === key || (recent.includes(key) && written[key]?.includes('?'));
      const first = quiet && written[key + 'Quiet'] ? key + 'Quiet' :
        privateMode && key === 'parent' ? 'guilt' : key;
      const pool = (key === 'ask' ? [topic + 'Ask', 'ask', 'lowAsk'] : [first, key + 'Again'])
        .filter(k => written[k] && !(privateMode && ['winAgain','bondAgain'].includes(k)));
      // Uma confirmação breve não deve fazer a Nuvem repetir o mesmo balão.
      if (key !== 'break' && key !== 'ask' && pool.every(k => recent.includes(k))) pool.push('hear', 'here', 'needTime');
      const id = choose(pool);
      expected = id;
      const playful = ['scarf','blue','laugh','origin','wool','drizzle','break'].includes(key);
      const happy = ['relief','smile','tears','win','news','words','happy','sister','favourite'].includes(key);
      const neutral = ['digital','feelings','family','change'].includes(key);
      if (!keep) topic = key;
      return { text: written[id], mood: happy || playful ? 'happy' : neutral ? 'idle' : 'care',
        joy: playful ? 'rir' : key === 'win' ? 'palmas' : happy || neutral ? '' : 'abracar' };
    };
    const respond = (text, r, hour, key = notice(text, r)) => {
      if (Date.now() > expiry) reset();
      const s = clean(text).replace(/^(?:nuvem|oh nuvem) /, '').replace(/ por favor$/, '');
      if (r.mood === 'help' || r.doubt?.kind === 'health' || r.chat === 'repeat') return null;
      if (key) return reply(key);
      if (listenOnly) {
        if (['howareyou','hello','morning','afternoon'].includes(r.chat) && !r.mood) return reply('quietHello');
        if (r.chat === 'babysleep' || r.chat === 'pausa') return reply('pauseQuiet');
        if (!r.chat && !r.doubt && !r.mood) return reply('hear');
      }
      if (question.test(s)) return answer('question');
      if (/^(?:espera|pausa|um momento|da me um (?:segundo|minuto)|deixa me pensar|preciso de pensar)$/.test(s)) return answer('continuing', 'breath-done');
      if (/^(?:estas ai|estas a ouvir(?: me)?|ouves me|posso (?:continuar|contar te uma coisa)|sabes (?:uma coisa|o que aconteceu))$/.test(s)) return answer('listening', 'listening');
      if (/^(?:vamos conversar|fala comigo|preciso de companhia|faz me companhia|podes ficar comigo|preciso de falar contigo|podemos (?:falar|conversar))(?: um (?:bocadinho|pouco))?$/.test(s)) {
        if (privateMode) return reply('hear');
        return answer('invite', hour >= 22 || hour < 6 ? 'daily-18' : '');
      }
      if (/^(?:es (?:uma pessoa|uma amiga(?: de verdade)?|(?:a )?minha amiga|humana|um robo|real)|(?:queres|podes) ser (?:a )?minha amiga|isto e (?:uma pessoa|ia))$/.test(s)) return answer('real');
      if (last.startsWith('chat-joke-') && /^(?:mais uma|outra|(?:diz|conta)(?: me)? outra|outra vez|quero outra)(?: piada)?$/.test(s)) return answer('joke');
      if (/^(?:sim|sim quero|quero|pode ser|vamos|vamos a isso|claro|gostava|aceito)$/.test(s)) {
        if (last === 'chat-sing-1') return { breath: true };
        if (last === 'chat-afternoon-2') return answer('better');
        if (last === 'lonely-2') return answer('heard');
        if (last === 'greet-night') return answer('night');
        if (last === 'chat-bored-1') return answer('sharing');
        if (topic || privateMode) return answer('continuing');
      }
      if (/^(?:ainda |agora |infelizmente )?nao(?: consigo| tenho| da| obrigada| ha ninguem| me apetece)?$/.test(s)) {
        if (last === 'chat-sing-1') return answer('continuing', 'breath-done');
        if (last === 'chat-afternoon-2') return answer('pause');
        if (last === 'lonely-2' || topic === 'lonely') return answer('together');
        if (topic || privateMode) return answer('continuing');
      }
      if (/^(?:e tu|e contigo|como (?:foi|correu|esta a correr) o teu dia|como (?:e que )?te (?:correu|esta a correr) o (?:teu )?dia|e o teu dia|e o teu|como estas tu|como (?:e que )?te sentes(?: tu)?)$/.test(s)) return answer('how');
      if (/^(?:foi |correu |estou |hoje |ate )?(?:muito |mesmo |bastante |mais )?(?:bem|bom|boa|otim[ao]|fixe|melhor|tranquil[ao]|maravilhos[ao])$/.test(s)) return answer('better');
      if (/^(?:foi |correu |estou |hoje )?(?:muito |mesmo |bastante )?(?:mal|mau|ma|pessim[ao]|pessimamente|horrivel|terrivel|complicad[oa]|dificil|nada bem|pior)$/.test(s)) {
        return last === 'chat-morning-1' ? answer('night', 'noite-1') : answer(last === 'greet-night' ? 'night' : 'sad');
      }
      if (/^(?:ainda |continua |estou |e )?(?:assim assim|mais ou menos|na mesma|igual|como ontem|o mesmo|nem por isso|nem sei|sei la|nao sei|um bocadinho|pois e|e isso|e mesmo isso|exatamente|ainda custa)$/.test(s)) {
        return answer(empathic.has(topic) ? topic : 'continuing');
      }
      if (/\b(?:nao estou (?:nada |la |muito )?(?:bem|feliz|contente)|nao correu (?:nada |muito )?bem|nao me sinto bem|nao foi (?:um dia )?(?:bom|facil))\b/.test(s)) return answer('sad');
      if (/\b(?:ja nao (?:me sinto|estou) (?:tao )?(?:sozinha|cansada|triste|ansiosa)|ja tenho (?:ajuda|companhia)|ja estou (?:muito )?melhor|agora (?:estou|sinto me) mais (?:calma|leve|tranquila))\b/.test(s)) return answer('better');
      if (/\bnao (?:estou|me sinto) (?:sozinha|cansada|triste|ansiosa)\b/.test(s)) return answer('continuing');
      if (/^(?:o dia foi longo|foi um dia (?:muito )?(?:comprido|longo|puxado|cansativo)|estou (?:toda )?rota|(?:ainda )?nao parei (?:o dia todo|um minuto))$/.test(s)) return answer('tired');
      if (/\b(?:nao dorme|acordou (?:de madrugada|varias vezes|\w+ vezes)|noite (?:horrivel|pessima|em branco|mal dormida)|passou a noite acordad[oa])\b/.test(s)) return privateMode ? reply('night') : answer('night');
      if (r.chat === 'joke') return answer('joke');
      if (r.chat === 'real') return answer('real');
      if (r.chat === 'morning' && !r.mood) return answer('morning');
      if (r.chat === 'afternoon' && !r.mood) return answer('afternoon');
      if (r.chat === 'hello' && !r.mood) return answer('welcome', hour >= 22 || hour < 6 ? 'daily-18' : '');
      if (r.chat === 'babysleep' && !r.mood) return privateMode ? reply('pauseQuiet') : answer('slept');
      if (r.chat === 'cry' || (r.chatFirst && r.chat !== 'babysleep') || (r.chat && !r.mood && r.chat !== 'ajuda')) return null;
      if (r.mood === 'guilt' && ['tired','night','work'].includes(topic)) return answer('guilt', 'guilt-3');
      if (r.mood === 'refusal') return answer('refuse');
      if (/^(?:e |foi |por causa d[oa] |o |a )*(?:trabalho|chefe|emprego|reuniao|turno)$/.test(s)) return answer('work');
      // Não adivinhar um estado de espírito a partir de uma pergunta factual.
      if (r.doubt && !r.mood && !/^(?:posso|podemos) (?:falar|conversar|contar)/.test(s)) return null;
      if (/\b(?:sem ninguem|ninguem (?:me ouve|me percebe|me compreende)|nao tenho (?:com quem|ninguem))\b/.test(s)) {
        return answer(topic === 'lonely' || privateMode ? 'together' : 'lonely');
      }
      const predicted = (model ||= fit())(s);
      const label = predicted || (r.mood === 'ok' ? 'happy' : r.mood);
      if (label === 'night' && last === 'chat-morning-1') return answer('night', 'noite-1 tired-6');
      if (label === 'proud' && r.chat === 'vitoria') return null;
      if (privateMode) {
        if (label === 'lonely') return answer('lonely', 'lonely-3 checkin-colo sad-1');
        if (['night','work','tired','guilt','pause','anxious','sad'].includes(label))
          return reply(({ anxious: 'worry', sad: 'low', pause: 'pauseQuiet' })[label] || label);
      }
      if (label && lines[label]) return answer(label);
      if (r.doubt || r.chat) return null;
      return answer(empathic.has(topic) || privateMode ? 'continuing' : 'sharing');
    };
    return { respond, notice, remember, setPrivate, listen, reset, private: () => privateMode };
  };
  window.DiaryCompanion = { create, control };
})();

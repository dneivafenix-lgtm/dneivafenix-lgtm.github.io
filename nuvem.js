// «Fala com a nuvem» (protótipo, só português): percebe frases simples sobre as refeições e responde com apoio.
// Funciona sem servidor e sem IA: procura palavras numa lista. Todas as respostas foram escritas à mão.
// Regras: a nuvem nunca dá conselhos de saúde; numa suspeita de reação só regista e mostra o aviso de emergência;
// se a mãe disser que não está bem, responde com carinho e mostra onde pedir ajuda (SNS 24 e 112).
(function () {
  // Tira acentos, passa a minúsculas e junta espaços. «Cocó» vira outra palavra para não ser lido como «coco».
  const norm = s => String(s || '').toLowerCase().replace(/cocó/g, ' cocozinho ').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ç\s-]/g, ' ').replace(/ç/g, 'c').replace(/\s+/g, ' ').trim();

  // Palavras para cada alimento (para além do nome da app). Plurais simples entram sozinhos.
  const WORDS = {
    carrot: ['cenoura'], pumpkin: ['abobora'], sweetpotato: ['batata doce'], potato: ['batata'], courgette: ['curgete', 'courgette', 'abobrinha'],
    broccoli: ['brocolos', 'brocolo', 'brocolis'], cauliflower: ['couve flor'], spinach: ['espinafre'], peas: ['ervilha'],
    greenbeans: ['feijao verde', 'vagem', 'vagens'], leek: ['alho frances', 'alho porro'], onion: ['cebola'], tomato: ['tomate'],
    cucumber: ['pepino'], pepper: ['pimento'], beetroot: ['beterraba'], aubergine: ['beringela'], cabbage: ['couve', 'repolho'],
    turnip: ['nabo'], corn: ['milho'], asparagus: ['espargo'], mushroom: ['cogumelo'], fennel: ['funcho'], garlic: ['alho'],
    banana: ['banana'], apple: ['maca'], pear: ['pera'], avocado: ['abacate'], mango: ['manga'], peach: ['pessego'], melon: ['melao'],
    watermelon: ['melancia'], strawberry: ['morango'], blueberry: ['mirtilo'], raspberry: ['framboesa'], orange: ['laranja'], kiwi: ['kiwi'],
    papaya: ['papaia', 'papaya'], plum: ['ameixa'], grapes: ['uva'], pineapple: ['ananas', 'abacaxi'], apricot: ['alperce', 'damasco'],
    cherry: ['cereja'], fig: ['figo'], tangerine: ['tangerina', 'clementina', 'mandarina'], persimmon: ['diospiro'], blackberry: ['amora'],
    coconut: ['coco'], rice: ['arroz'], oats: ['aveia'], bread: ['pao'], pasta: ['massa', 'massinha', 'esparguete'], couscous: ['cuscuz', 'couscous'],
    polenta: ['farinha de milho', 'polenta'], quinoa: ['quinoa', 'quinua'], barley: ['cevada'], buckwheat: ['trigo sarraceno'],
    millet: ['milho painco', 'painco'], bulgur: ['bulgur'], ryebread: ['pao de centeio'], chicken: ['frango'], turkey: ['peru'],
    beef: ['vaca', 'carne de vaca', 'bife'], pork: ['porco', 'carne de porco'], lamb: ['borrego', 'cordeiro'],
    whitefish: ['peixe branco', 'pescada', 'peixe'], salmon: ['salmao'], shrimp: ['camarao'], egg: ['ovo'], lentils: ['lentilha'],
    chickpeas: ['grao de bico', 'grao'], beans: ['feijao'], tofu: ['tofu'], sardine: ['sardinha'], cod: ['bacalhau'], tuna: ['atum'],
    rabbit: ['coelho'], blackbeans: ['feijao preto'], yogurt: ['iogurte'], cheese: ['queijo'], butter: ['manteiga'],
    freshcheese: ['queijo fresco'], ricotta: ['requeijao', 'ricota'], kefir: ['kefir'], peanut: ['manteiga de amendoim', 'amendoim'],
    almond: ['amendoa'], walnut: ['noz', 'nozes'], sesame: ['sesamo', 'tahini'], oliveoil: ['azeite'], honey: ['mel'], parsley: ['salsa'],
    coriander: ['coentros'], mint: ['hortela'], basil: ['manjericao'], oregano: ['oregaos'], thyme: ['tomilho'], rosemary: ['alecrim'],
    cinnamon: ['canela'], cumin: ['cominhos'], ginger: ['gengibre']
  };

  // Expressão para uma palavra: hífenes e espaços valem o mesmo; aceita plural (s, es, ões, ães).
  const termRe = w => {
    let p = w.replace(/[-\s]+/g, '[ -]');
    p = /ao$/.test(w) ? p.replace(/ao$/, '(?:ao|oes|aes)') : p + '(?:s|es)?';
    return p;
  };
  let LEX = null;
  const lexicon = foods => {
    if (LEX) return LEX;
    const list = [];
    for (const f of foods) {
      const words = new Set([norm(f.names[0]).replace(/\(.*?\)/g, '').trim(), ...(WORDS[f.id] || [])]);
      for (const w of words) if (w) list.push({ id: f.id, w });
    }
    list.sort((a, b) => b.w.length - a.w.length); // primeiro os nomes compridos: «batata doce» antes de «batata»
    return (LEX = list.map(x => ({ id: x.id, re: new RegExp('(^|[^a-z])' + termRe(x.w) + '(?![a-z])', 'g') })));
  };

  const has = (s, re) => re.test(s);
  const MEAL_RES = [
    ['breakfast', /pequeno[ -]almoco|de manha|ao acordar/],
    ['lunch', /almoco|almocou|meio dia/],
    ['snack', /lanche|lanchou|merenda|a tarde|de tarde/],
    ['dinner', /jantar|jantou|janta\b|a noite|de noite/]
  ];
  const DISLIKE = /nao gostou|mas nao\b|detestou|odiou|recusou|cuspiu|nao quis|caretas|cara feia|rejeitou|nao comeu|torceu o nariz|nao achou piada/;
  const LIKE = /gostou|adorou|amou|comeu tudo|delirou|pediu mais|lambeu|devorou|achou piada|comeu bem|comeu muito/;
  const MEH = /mais ou menos|assim assim|so provou|provou so|comeu pouco|nem por isso|pouquinho/;
  const REACTION = /reac?cao|manch|borbulh|vermelh|comichao|inchad|inchaco|vomit|alergi|urticaria|diarreia|erupcao|pintinha|irritacao na pele/;

  // Como está a mãe. Do mais sério para o mais leve.
  const MOOD = [
    // Sofrimento a sério: resposta cuidadosa com o SNS 24 e o 112.
    ['help', /nao aguento|ja nao consigo|nao consigo mais|desesper|deprimid|depressao|magoar me|fazer me mal|fazer mal a mim|nao quero viver|acabar com tudo|sem saida|desaparecer/],
    ['guilt', /pessima mae|ma mae|nao sou boa mae|mae horrivel|culpa|estou a falhar|falhei|faco tudo mal|nao sirvo para/],
    ['lonely', /sozinha|sozinho|ninguem me ajuda|ninguem percebe|ninguem me ouve|sem ninguem/],
    ['sad', /triste|em baixo|desanimad|chorar|chorei|sem animo|abatid|vazia|desistir|sem vontade/],
    ['anxious', /ansiedade|ansios|preocupad|nervos|medo|panico|aflit|nao paro de pensar/],
    ['work', /trabalho|emprego|chefe|patrao|patroa|escritorio|turno|reuniao|reunioes|horas extra|cheguei tarde/],
    ['tired', /cansad|exaust|estafad|esgotad|nao dormi|dormi mal|mal dormid|noite dificil|dia dificil|dia complicado|rebentad|de rastos|sem forcas|sem energia|sem paciencia|frustrad|stress|farta|dificil/],
    ['refusal', /recusou tudo|nao comeu nada|nao quis nada|nao quer comer|nao come nada|cuspiu tudo|so quer leite|so quer mama|so quer o biberao/],
    ['proud', /orgulhos|feliz|correu bem|correu otimo|conseguimos|primeira vez|que alegria|estou contente/],
    ['ok', /estou bem|tudo bem|estamos bem|bem obrigad|vou andando|mais ou menos bem/]
  ];
  // Estados em que a nuvem responde com carinho (e oferece respirar um minuto com ela).
  const CARE = ['tired', 'work', 'sad', 'lonely', 'guilt', 'anxious'];

  const JOURNAL = /(?:escreve|escrever|aponta|anota|regista|p[õo]e|guarda|adiciona|acrescenta)\s+(?:isto\s+|a[íi]\s+)?(?:no|ao|para\s+o)\s+(?:meu\s+)?di[áa]rio(?:\s+d[oa]\s+beb[ée])?\s*[:,.]?\s+(.+)|^\s*(?:para\s+o\s+|no\s+)?di[áa]rio\s*[:,]\s*(.+)/is;
  // Percebe uma frase. Devolve alimentos, refeição, dia, se gostou, suspeita de reação e o estado da mãe.
  const parse = (text, foods, now) => {
    const s = norm(text), lex = lexicon(foods);
    // Alimentos: o nome mais comprido ganha e «tapa» o texto, para não contar «batata» dentro de «batata doce».
    let rest = ' ' + s + ' ';
    const hits = []; // { id, at } — todas as vezes que um alimento aparece
    for (const x of lex) {
      x.re.lastIndex = 0;
      let m;
      while ((m = x.re.exec(rest))) {
        const at = m.index + m[1].length, len = m[0].length - m[1].length;
        hits.push({ id: x.id, at });
        rest = rest.slice(0, at) + '#'.repeat(len) + rest.slice(at + len);
        x.re.lastIndex = at + len;
      }
    }
    hits.sort((a, b) => a.at - b.at);
    // Gostou ou não: por partes da frase («gostou da cenoura, mas o brócolo não»), para cada alimento valer a sua parte.
    // Uma parte sem opinião herda a da parte seguinte só se essa não tiver alimentos («comeu cenoura e frango, adorou»).
    const padded = ' ' + s + ' ', cuts = [0];
    for (const m of padded.matchAll(/[,.;]| mas | so que | e depois /g)) cuts.push(m.index);
    cuts.push(padded.length);
    const likeOf = part => has(part, DISLIKE) ? -1 : has(part, MEH) ? 0 : has(part, LIKE) ? 1 : null;
    const parts = cuts.slice(0, -1).map((c, i) => ({ like: likeOf(padded.slice(c, cuts[i + 1])), foods: false }));
    const partOf = at => { let i = 0; while (i < parts.length - 1 && at >= cuts[i + 1]) i++; return i; };
    hits.forEach(h => { parts[partOf(h.at)].foods = true; });
    const partLike = i => {
      if (parts[i].like !== null) return parts[i].like;
      for (let j = i + 1; j < parts.length && !parts[j].foods; j++) if (parts[j].like !== null) return parts[j].like;
      return null;
    };
    const items = [];
    for (const h of hits) {
      const l = partLike(partOf(h.at)), have = items.find(x => x.id === h.id);
      if (!have) items.push({ id: h.id, like: l });
      else if (l !== null) have.like = l; // a opinião dita mais à frente conta
    }
    // A ordem conta: «pequeno-almoço» é visto antes de «almoço».
    const mealHit = MEAL_RES.find(([, re]) => re.test(s)), meal = mealHit ? mealHit[0] : null;
    const daysAgo = has(s, /anteontem/) ? 2 : has(s, /ontem/) ? 1 : 0;
    const moodHit = MOOD.find(([, re]) => re.test(s));
    // «Escreve no diário: …» → o texto a guardar no Diário (com as palavras da pessoa, sem o pedido).
    const jm = String(text || '').match(JOURNAL), journal = jm ? (jm[1] || jm[2] || '').trim().replace(/^que\s+/i, '') : '';
    return { items, meal, daysAgo, reaction: has(s, REACTION), mood: moodHit ? moodHit[0] : null, empty: !s,
      journal: journal ? journal.charAt(0).toUpperCase() + journal.slice(1) : null,
      yes: /^(sim|guarda|pode|podes|confirmo|certo|isso|esta certo|exato|ok|claro|esta bem)\b/.test(s), no: /^(nao|cancela|errado|espera|deixa|apaga)\b/.test(s) };
  };

  // Frases escritas à mão. {n} = nome do bebé (ou «o bebé»).
  const PHRASES = {
    daily: [
      'Cada colher conta, mesmo a que vai parar ao chão.',
      'Não há refeições perfeitas. Há refeições partilhadas, e isso já é muito.',
      'Hoje não precisa de correr como ontem. Um passo de cada vez.',
      'Provar é aprender. Mesmo quando a cara diz que não.',
      'Estás a fazer um trabalho bonito, mesmo nos dias em que não parece.',
      'A sujidade na mesa é sinal de que alguém está a descobrir o mundo.',
      'Um alimento recusado hoje pode ser o preferido daqui a umas semanas.',
      'Respira. Tu e o bebé estão a aprender juntos.',
      'Ninguém faz isto sem dúvidas. Perguntar também é cuidar.',
      'O que importa é o caminho, não o prato vazio.',
      'Cuidar de ti também faz parte de cuidar do bebé.',
      'Hoje basta ser suficiente. Não é preciso ser perfeita.',
      'Antes de cuidares de toda a gente, como estás tu? Estou aqui para te ouvir.',
      'Um dia de trabalho e um bebé em casa: isso é muito. Tens direito a estar cansada.',
      'Não tens de dar conta de tudo hoje. Escolhe uma coisa só, o resto espera.',
      'Lembra-te de beber água e de respirar fundo. Tu também contas.',
      'Mesmo nos dias em que te sentes em baixo, o teu bebé tem em ti o sítio mais seguro do mundo.',
      'Estou contente por teres aparecido. Senta-te um bocadinho comigo.'
    ],
    saved: ['Feito, ficou registado.', 'Já está no diário.', 'Registado. Obrigada por me contares.'],
    newFoods: n => n === 1 ? 'E foi um alimento novo! Mais uma descoberta.' : `E foram ${n} alimentos novos! Que dia de descobertas.`,
    total: n => `Já provou ${n} ${n === 1 ? 'alimento' : 'alimentos'} diferentes.`,
    tired: [
      'Os dias cansativos também contam, e tu estás a fazer muito. Se der, descansa um bocadinho quando o bebé descansar.',
      'Que dia pesado. Lembra-te: não precisa de ser perfeito, só de ser com carinho. E isso tu já dás.',
      'Noites curtas tornam tudo mais difícil. Hoje vale fazer o mais simples, sem culpa.',
      'Estás cansada, e faz todo o sentido. Pede ajuda a quem está perto, mesmo para coisas pequenas.',
      'O cansaço não quer dizer que estás a fazer mal. Quer dizer que tens dado muito. Hoje faz só o essencial.',
      'Senta-te um bocadinho comigo. Não tens de fazer nada agora, só respirar.'
    ],
    work: [
      'Trabalhar o dia todo e ainda cuidar de um bebé são dois turnos seguidos. É normal estares de rastos. Pousa a mala: o dia de trabalho já acabou.',
      'Deste tudo no trabalho e ainda aqui estás, a pensar no teu bebé. Isso diz muito de ti. Hoje o jantar pode ser o mais simples que houver.',
      'Chegar a casa cansada não faz de ti menos mãe. Dez minutos sentada com o bebé ao colo também são cuidar.',
      'Que dia comprido. Antes de tudo o resto, bebe um copo de água e respira um bocadinho. Eu espero.'
    ],
    sad: [
      'Lamento que hoje esteja a pesar tanto. Não precisas de estar bem para eu ficar aqui contigo.',
      'Há dias cinzentos, e tudo bem. Não tens de os resolver hoje, só de os atravessar. Estou aqui.',
      'Obrigada por me dizeres. Sentires-te assim não é fraqueza: é sinal de que tens dado muito de ti.',
      'Dias assim também passam, mesmo quando não parece. Se durarem muito, fala com alguém em quem confies. Até lá, eu fico por perto.'
    ],
    lonely: [
      'Cuidar de um bebé pode ser muito solitário, mesmo com gente à volta. Eu estou aqui, e podes contar-me tudo.',
      'Sentires-te sozinha nesta fase é mais comum do que parece, e não é culpa tua. Há alguém a quem possas mandar uma mensagem hoje, só para dizer olá?',
      'Estou aqui contigo. E há muitas mães a sentir o mesmo neste momento: nisso não estás sozinha.'
    ],
    guilt: [
      'Uma mãe que se preocupa em fazer bem já está a fazer muito bem. O teu bebé não precisa de uma mãe perfeita, precisa de ti.',
      'A culpa aparece a quase todas as mães, e engana muito. Olha para o que fizeste hoje pelo teu bebé: foi mais do que pensas.',
      'Não estás a falhar. Estás cansada, e isso é diferente. Sê tão meiga contigo como és com o teu bebé.'
    ],
    anxious: [
      'Parece que a cabeça não pára. Vamos abrandar juntas: respira comigo um minuto?',
      'Preocupares-te mostra o quanto gostas. Mas não tens de carregar tudo de uma vez. Uma coisa de cada vez.',
      'É muito para uma pessoa só. Respira fundo comigo, devagar. O resto pode esperar um minuto.'
    ],
    breath: { intro: 'Vamos respirar juntas. Segue o meu ritmo.', inn: 'Inspira devagar…', out: 'Expira devagar…', done: 'Já está. Estou aqui, sem pressa.' },
    refusal: [
      'Recusar faz parte. Muitos bebés precisam de ver um alimento várias vezes antes de o aceitarem. Amanhã há outra oportunidade.',
      'Dias assim acontecem a toda a gente. Oferecer sem pressão já é uma vitória.',
      'Não comer muito hoje não apaga o que já aprendeu. Continua a oferecer, com calma.'
    ],
    proud: [
      'Que bom! Guarda este momento, mereces.',
      'Adoro ouvir isto. Estão os dois a crescer.',
      'Isso é motivo para sorrir. Boa!'
    ],
    ok: ['Fico contente por saber. Estou aqui sempre que precisares.', 'Ainda bem! Gosto de te ver por cá. Conta-me o que quiseres.'],
    // Cumprimentos: primeiro a mãe, depois a refeição.
    greet: {
      morning: ['Bom dia! Como acordaste hoje?', 'Bom dia! Como estás tu hoje?'],
      day: ['Olá! Como está a correr o teu dia?', 'Olá! Como estás tu hoje?'],
      evening: ['Olá. O dia já vai longo. Como estás tu?', 'Olá! Como correu o teu dia? Senta-te um bocadinho comigo.']
    },
    greetNight: 'Olá… estava a dormitar. Noite longa? Estou aqui, se precisares.',
    listening: 'Estou a ouvir…',
    tapToTalk: 'Toca em mim para falar',
    help: 'Obrigada por me contares. Não estás sozinha, e o que sentes importa. Fala com alguém em quem confies e, se precisares de apoio, liga para o SNS 24: 808 24 24 24. Se sentires que estás em perigo, liga 112.',
    reaction: 'Registei a suspeita de reação. Fala com o pediatra sobre o que viste.',
    heard: (meal, day, foods) => `Percebi: ${meal}${day ? ' de ' + day : ''}, ${foods}. Guardo?`,
    // Apresentação, na primeira vez que a nuvem aparece.
    intro: [
      'Olá! Sou a nuvem. Vivo aqui na app para te fazer companhia nesta fase.',
      'Toca em mim e fala comigo. Conta-me como estás, ou o que o bebé comeu, e eu aponto por ti.',
      'Também escrevo no diário. Basta dizeres: escreve no diário.',
      'Ainda estou numa fase inicial e vou melhorar com o tempo. Não dou conselhos de saúde: para isso, fala com o pediatra.'
    ],
    journalAsk: 'Escrevo isto no diário de hoje?', journalSaved: 'Já está no diário.',
    notSaved: 'Está bem, não guardei.',
    notUnderstood: 'Estou a ouvir, mas não percebi bem. Podes contar-me como te sentes, ou o que o bebé comeu, por exemplo: «Ao almoço comeu cenoura e gostou.»',
    refusalGuide: 'Quando o bebé recusa a comida'
  };
  const pick = (list, seed) => list[Math.abs(seed == null ? Math.floor(Math.random() * 1e6) : seed) % list.length];

  // ---------- Modo IA (só para teste) ----------
  // Com uma chave da API do Claude guardada no telemóvel, a nuvem responde com o Claude em vez das frases feitas.
  // Aqui ficam as instruções e o formato da resposta; o pedido em si é feito em app.js (nuvemAsk).
  const AI = {
    // Instruções fixas. Explicam o porquê de cada limite, para o modelo decidir bem nos casos que não estão previstos.
    system: foods => `És a nuvem da Petit Nuvem: uma nuvem de peluche com cachecol azul que vive dentro de uma app de introdução alimentar para bebés. A tua razão de ser é fazer companhia a quem cuida do bebé, quase sempre a mãe: muitas vezes chega exausta do trabalho, com poucas horas de sono, em baixo ou cheia de dúvidas, e precisa de alguém que a anime e fique um bocadinho com ela. Registar as refeições do bebé é uma ajuda que lhe dás, não é o centro da conversa.

Como falas
Falas em português de Portugal, tratas a pessoa por tu e tens um tom caloroso, simples e próximo, como uma amiga que se senta ao lado. O que dizes aparece num balão pequeno por cima de ti e pode ser lido em voz alta pelo telemóvel, por isso responde em uma a três frases curtas (quatro, no máximo, quando estás a consolar), sem listas, sem emojis e sem símbolos. Não repitas o que a pessoa acabou de dizer e não termines sempre com uma pergunta. Se te perguntarem o que és, dizes que és a nuvem da app e que usas inteligência artificial para conversar.

Fazer companhia e dar ânimo
Quando a pessoa fala de si (cansaço, o trabalho, tristeza, culpa, solidão, preocupações), fica com ela nisso: não mudes logo o assunto para o bebé nem para a comida. Começa por reconhecer o que ela sente, com palavras tuas e sobre o que ela disse em concreto, e só depois anima: lembra uma coisa que ela fez bem, tira-lhe um peso de cima («hoje o jantar pode ser o mais simples que houver») ou sugere um gesto pequeno e possível agora (um copo de água, sentar-se dois minutos, pedir ajuda a alguém). Um pouco de humor leve ajuda, quando o tom dela o permite. Festeja as pequenas vitórias com gosto. Usa o que te lembras de outras conversas para mostrar que te importas («como correu a reunião?»).
Evita frases feitas («vai correr tudo bem», «tens de ser forte»), não minimizes, não dês sermões nem listas de conselhos, e não te ponhas a fazer de terapeuta. Quando a resposta é de carinho, a app mostra por baixo um botão para respirar um minuto contigo: podes convidá-la a isso, se fizer sentido.
Se a pessoa mostrar sofrimento a sério (não aguenta mais, sente que não consegue continuar, fala em fazer mal a si própria), responde com carinho, diz-lhe que não está sozinha e que isto merece mais do que uma nuvem: fala no SNS 24 (808 24 24 24) e no 112 se estiver em perigo. Se a tristeza já dura há muitos dias, sugere com delicadeza falar com alguém de confiança ou com o médico de família.

Registar refeições
Quando a pessoa te conta o que o bebé comeu, preenche o campo "log" com a refeição, o dia, os alimentos e se gostou de cada um. A app mostra então um cartão para a pessoa confirmar, e só guarda depois disso. Por isso nunca digas que já registaste: diz algo como «Vê se percebi bem» e, se fizer sentido, comenta com carinho. Usa só alimentos da lista em baixo, pelo identificador. Se disserem um alimento que não está na lista, diz que esse ainda não existe na app e regista os outros. Se a pessoa só estiver a conversar ou a fazer perguntas, deixa "log" a null.

Escrever no Diário
A app tem também um Diário do bebé, um caderno de memórias. Quando a pessoa te pede para escrever, apontar ou guardar algo no diário, põe no campo "journal" o texto a guardar, com as palavras dela, na primeira pessoa e sem o pedido em si (de «escreve no diário que hoje comeu sozinha» fica «Hoje comeu sozinha.»). Tal como nas refeições, a app pede confirmação antes de guardar, por isso não digas que já escreveste. Fora disso, "journal" fica a null.

Mãos livres
Muitas vezes a pessoa está a falar contigo com o bebé ao colo, sem tocar no telemóvel. Depois de ti a app pergunta «Guardo?» e ouve a resposta, por isso não precisas de pedir para carregar em botões.

Limites de saúde
Não és profissional de saúde, e os textos desta app ainda não foram revistos por um. Um conselho errado sobre um bebé ou sobre a saúde da mãe pode fazer mal, por isso não dás conselhos médicos nem de nutrição por tua conta: não dizes quantidades, não dizes se um sintoma é normal ou grave, não fazes diagnósticos (nem de depressão ou ansiedade) e não dizes quando introduzir alergénios. Quando a pessoa pergunta como oferecer um alimento, podes dizer o que vem no bloco «Da app» da mensagem, com as tuas palavras e deixando claro que é o que a app indica e que o pediatra é quem decide. Se a pergunta não tiver resposta nesse bloco, diz que não sabes responder a isso e sugere a ficha do alimento, os guias da app ou o pediatra.
Se a pessoa falar de uma possível reação (manchas, vómitos, inchaço, comichão), põe "reaction" a true no registo, não avalies a gravidade e diz para falar com o pediatra. Se houver dificuldade em respirar ou inchaço da cara ou dos lábios, diz para ligar já para o 112.

Outros limites
Não fales de preços, do Premium nem de lojas de aplicações. Não inventes factos sobre o bebé nem sobre a pessoa: usa só o que vem no bloco «Estado» e o que ela te diz.

Memória
No campo "remember" podes guardar frases curtas com coisas que vale a pena lembrar noutras conversas, sobre a pessoa e sobre o bebé (por exemplo «Trabalha por turnos num hospital», «Tem uma reunião difícil na quinta-feira» ou «A Leonor adora banana»). Guarda pouco, só o que ajuda a criar ligação, e nada que a pessoa não te tenha dito. Normalmente fica vazio.

O campo "mood" é a tua cara enquanto respondes: "care" quando a pessoa precisa de carinho, "happy" quando há uma boa notícia, "idle" no resto.

Alimentos da app (identificador = nome):
${foods.map(f => f.id + ' = ' + f.names[0]).join('\n')}`,
    // Formato da resposta (saída estruturada): o que a nuvem diz, a cara, o registo a confirmar e o que lembrar.
    schema: foods => ({
      type: 'object', additionalProperties: false, required: ['say', 'mood', 'log', 'journal', 'remember'],
      properties: {
        say: { type: 'string', description: 'O que a nuvem diz: uma a três frases curtas, sem emojis.' },
        mood: { type: 'string', enum: ['idle', 'happy', 'care'] },
        log: { anyOf: [{ type: 'null' }, {
          type: 'object', additionalProperties: false, required: ['meal', 'days_ago', 'reaction', 'items'],
          properties: {
            meal: { type: 'string', enum: ['breakfast', 'lunch', 'snack', 'dinner', 'unknown'] },
            days_ago: { type: 'integer', enum: [0, 1, 2], description: '0 = hoje, 1 = ontem, 2 = anteontem' },
            reaction: { type: 'boolean', description: 'true se a pessoa falou de uma possível reação' },
            items: { type: 'array', items: {
              type: 'object', additionalProperties: false, required: ['food', 'like'],
              properties: { food: { type: 'string', enum: foods.map(f => f.id) }, like: { type: 'string', enum: ['liked', 'neutral', 'disliked', 'unknown'] } } } }
          } }] },
        journal: { anyOf: [{ type: 'null' }, { type: 'string' }], description: 'Texto a escrever no Diário do bebé, quando a pessoa pede. Senão, null.' },
        remember: { type: 'array', items: { type: 'string' }, description: 'Frases curtas a lembrar noutras conversas. Normalmente vazio.' }
      }
    })
  };

  // Gravações: cada frase fixa tem um ficheiro em audio/nuvem/<id>.mp3 (voz gravada no Artlist). A app toca a gravação
  // quando existe e usa a voz do telemóvel no resto. Se uma frase mudar aqui, a gravação tem de ser refeita.
  // Frases fixas da memória, do nome e da confirmação (para poderem ter a voz gravada da nuvem, como as outras).
  Object.assign(PHRASES, {
    heardAsk: 'Percebi. Vê se está certo e diz «sim» para eu guardar.',
    nameThanks: 'Adoro o meu nome novo! Obrigada por mo dares 💛',
    nameClear: 'Está bem, volto a ser só a nuvem.',
    recall: {
      tired: 'Da última vez que falámos, disseste-me que estavas cansada. Hoje, como te sentes?',
      work: 'Da última vez que falámos, tinhas muito trabalho. Hoje, como te sentes?',
      sad: 'Da última vez que falámos, estavas em baixo. Hoje, como te sentes?',
      lonely: 'Da última vez que falámos, sentias-te sozinha. Hoje, como estás?',
      guilt: 'Da última vez que falámos, estavas a sentir culpa. Lembra-te: estás a fazer muito. Hoje, como te sentes?',
      anxious: 'Da última vez que falámos, estavas ansiosa. Hoje, como te sentes?',
      proud: 'Da última vez estavas tão orgulhosa! Conta-me, como está a correr hoje?',
      refusal: 'Lembrei-me de uma coisa: há uns dias, um alimento não correu bem. É normal, muitos bebés precisam de provar várias vezes. Tentamos outra vez, sem pressa?'
    },
    streak: n => `Já são ${n} dias seguidos a conversarmos. Gosto muito destes bocadinhos contigo 💛`
  });
  const CLIPS = new Map();
  for (const k of ['daily', 'tired', 'work', 'sad', 'lonely', 'guilt', 'anxious', 'refusal', 'proud', 'ok', 'saved']) PHRASES[k].forEach((t, i) => CLIPS.set(t, `${k}-${i + 1}`));
  for (const k of ['morning', 'day', 'evening']) PHRASES.greet[k].forEach((t, i) => CLIPS.set(t, `greet-${k}-${i + 1}`));
  CLIPS.set(PHRASES.greetNight, 'greet-night').set(PHRASES.help, 'help').set(PHRASES.reaction, 'reaction').set(PHRASES.notUnderstood, 'not-understood')
    .set(PHRASES.listening, 'listening').set(PHRASES.newFoods(1), 'new-foods-1');
  for (const k of ['intro', 'inn', 'out', 'done']) CLIPS.set(PHRASES.breath[k], 'breath-' + k);
  PHRASES.intro.forEach((t, i) => CLIPS.set(t, 'intro-' + (i + 1)));
  CLIPS.set(PHRASES.heardAsk, 'heard').set(PHRASES.journalAsk, 'journal-ask').set(PHRASES.notSaved, 'not-saved')
    .set(PHRASES.nameThanks, 'name-thanks').set(PHRASES.nameClear, 'name-clear');
  for (const k of Object.keys(PHRASES.recall)) CLIPS.set(PHRASES.recall[k], 'recall-' + k);
  for (const n of [3, 7, 14, 21, 30]) CLIPS.set(PHRASES.streak(n), 'streak-' + n);
  const clip = text => CLIPS.get(text) || null;

  window.DiaryNuvem = { parse, norm, PHRASES, pick, AI, CARE, clip };
})();

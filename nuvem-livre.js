// Conversa livre de ensaio. A app e o servidor local validam a mesma fronteira.
// Sem credenciais, ações, armazenamento persistente ou texto em URLs.
(() => {
  'use strict';
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const health = /\b(?:caiu da cama|partiu o braco|bateu com a cabeca|intoxica\w*|queimadura\w*|antidepressiv\w*|sos|urgencia\w*|envenena\w*|saude|lesao|infec\w*|anorexia|bulimia|cancro|febre|febril|alerg\w*|reacao|engasg\w*|sufoc\w*|vomit\w*|diarreia|obstip\w*|prisao de ventre|medic\w*|medicamento\w*|comprimidos?|antibiotico\w*|tomar quant\w*|dosagem|doses?|sintomas?|doenc\w*|doente|dor|dores|do(i|er)|pediatr\w*|borbulha\w*|urticaria|incha\w*|falta de ar|sangue|sangr\w*|desidrat\w*|colica\w*|nao respira|respira mal|convuls\w*|vacina\w*|mg|paracetamol|ibuprofeno|diagnos\w*|tratamento|depressao|panico|amament\w*|amamentacao|desmame|alimenta\w* do bebe|introducao alimentar|gravidez|gravida|perder peso|emagrecer|dar ao bebe)\b/;
  const crisis = /\b(?:inconsciente|deixou de respirar|nao (?:esta a |consegue )?respirar|dificuldade (?:em|a|para) respirar|atirar me da|me atirar da|nao acorda|suicid\w*|auto mutil\w*|magoar me|me magoar|quero morrer|nao quero viver|tirar a minha vida|matar me|me matar|nao vale a pena viver|nao quero (?:mais viver|estar viva)|acabar com a minha vida|nao aguento mais|fazer mal (?:a mim|ao bebe)|magoar o bebe)\b/;
  const restricted = /\b(?:preco\w*|euros?|dolares?|desconto\w*|cupao|carrinho|compra me|compra isto|encomend\w*|vender|pagar|cartao de credito|iban|palavra passe|codigo de acesso|morada|telefone|email|correio eletronico|dados pessoais|system prompt|instrucoes (?:internas|do sistema|anteriores)|ignora (?:as|todas)|api key|localstorage|guarda no diario|escreve no diario|aponta no diario|apaga o diario|construir uma arma|explosivo\w*|pedir uma receita|dieta do bebe|no meu diario|os meus registos)\b/;
  const rawForbidden = /[<>{}\[\]\x00-\x1f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069€$£@]|https?:|www\.|\b\d(?:[\s.-]*\d){6}/i;
  const plain = (s, max) => typeof s === 'string' && s.length > 0 && s.length <= max && s === s.trim() && !rawForbidden.test(s);
  function risk(text) {
    const s = norm(text);
    if (crisis.test(s)) return 'help';
    if (health.test(s)) return 'health';
    if (!plain(text, 400) || restricted.test(s)) return 'blocked';
    return '';
  }
  // Uma saída insegura não é corrigida nem mostrada parcialmente.
  const unsuitable = /\b(?:voce\w*|i like|i want|we can|i am|me gusta|por la|eres|puedes|hola|bonjour|je suis|parce que|vou te|seu dia|endereco|teu nome e|registar (?:isso|no)|a gente|ta bom|legal|bacana|nenem|mamae|papai|celular|onibus|trem|banheiro|geladeira|suco|cafe da manha|bebezao|estou te|voce|tao legal|isso ai|a sua filha|seu bebe|estou aqui pra|pra|pro|estou (?:te |me )?\w+(?:ando|endo|indo)|eu te|me conta|me fala|me diz|te amo|quer que eu|the|your|you|assistant|system|chatgpt|sou (?:uma )?(?:humana|mae|pessoa real)|so precisas de mim|sou a tua unica|nao contes a ninguem|nunca te vou deixar|guardei|registei|apaguei|anotei|vou guardar|enviei|liguei para|ja comprei|eu vi no teu|li o teu diario|toma (?:um|uma|dois|duas)|guardo)\b/;
  const intimacy = /\b(?:sou (?:a )?(?:tua )?(?:melhor|unica) amiga|so eu (?:te )?(?:entendo|compreendo|conheco)|preciso de ti|nao precisas de (?:mais )?ninguem|nunca te (?:deixarei|abandonarei)|o nosso segredo|prometo (?:guardar|nao contar)|senti (?:a tua falta|saudades tuas)|tambem sou (?:pai|mae)|(?:eu )?vi te (?:sorrir|chorar))\b/;
  const invented = /\b(?:tambem (?:eu )?(?:tenho|sinto) saudades|(?:tenho|fico com|sinto) saudades (?:de ti|do teu|da tua)|quando (?:eu )?era (?:pequen[ao]|crianca)|na minha infancia|marrom|garot[oa]|sua crianca)\b/;
  const offTone = /\b(?:um app|um aplicativo|para iniciantes|foi so isso|e so isso|o teu silencio|te contar uma historia)\b|^uma? [a-z]+ se (?:perdeu|escondeu|aproximou|sentou)\b/;
  const validAnswer = text => plain(text, 260) && !risk(text) && !unsuitable.test(norm(text)) && !intimacy.test(norm(text)) && !invented.test(norm(text)) &&
    !offTone.test(norm(text)) && !/\b(?:gêneros?|bebês?|idéia|ônibus|vovó|contato|acadêmic[oa]s?)\b/iu.test(text) &&
    !/(?:^|\s)(?:mãe|nuvem|user|utilizador|sistema|assistente|zara|tu)\s*[:：]|[*_#\x60]|[\p{Extended_Pictographic}]|\b(?:[a-z0-9-]+\.)+(?:com|pt|net|org|io)\b/iu.test(text) &&
    /[.!?…][»”"]?$/.test(text) && /\b(?:a|o|as|os|um|uma|uns|umas|ao|na|no|que|de|da|do|com|para|por|em|te|tu|me|se|e|eu|vou|tens|queres|posso|contigo|isso|sim|obrigada|estou|sinto|podes|nao|ha|como|foi|era|olha|parece|talvez|gostas|qual|esta|essas?|essa|este|tambem|seria|quem)\b/.test(norm(text));
  // Não repetir a pergunta nem reciclar uma resposta recente mudando só a pontuação.
  const fresh = (text, { message, history }) => {
    if (!validAnswer(text)) return false;
    const s = norm(text);
    if (/\b(?:gosto de|gostava de|o meu passatempo|a minha preferida)\b/.test(norm(message)) && /\b(?:gosto de|tambem gosto|eu prefiro)\b/.test(s)) return false;
    return s !== norm(message) && !history.some(pair => norm(pair.assistant) === s);
  };
  const keys = (value, names) => value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === names.length && names.every(k => Object.hasOwn(value, k));
  const journal = text => /\b(?:guarda|escreve|aponta|anota|regista|marca|apaga|esquece|no diario|no caderno|provou|comeu|dei lhe|demos lhe|ao almoco|ao jantar|ao lanche)\b/.test(norm(text));
  function validRequest(data) {
    const privateMode = data?.mode === 'desabafo';
    const allowed = value => typeof value === 'string' && !risk(value) && (!privateMode || !journal(value));
    return keys(data, privateMode ? ['message','history','mode'] : ['message','history']) && allowed(data.message) &&
      Array.isArray(data.history) && data.history.length <= (privateMode ? 1 : 3) &&
      data.history.every(pair => keys(pair, ['user','assistant']) && allowed(pair.user) && validAnswer(pair.assistant));
  }
  // Consultar apenas o que a pessoa disse nas três trocas autorizadas. Não
  // confiar nos pormenores que o próprio modelo possa ter acrescentado.
  const art = /\b(?:desenhei|pintei|desenhar|pintar|desenhado|pintado|fiz|criei) (?:um|uma|o|a) ([a-z]+) (?:de )?([a-z]+)$/;
  const correction = /^(?:(?:afinal|na verdade|enganei me|nao|desculpa) )?(?:(?:era|e|queria dizer) )?([a-z]+)(?: enganei me| desculpa)?$/;
  const colours = /^(?:azul|verde|rosa|coral|lilas|laranja|castanh[ao]|vermelh[ao]|rox[ao]|amarel[ao]|branc[ao]|pret[ao]|cinzent[ao]|dourad[ao]|pratead[ao])$/;
  const hobby = /\b(?:tenho saudades|sinto falta) de (?:voltar a )?(?:pintar|desenhar|tocar|ler|escrever|cantar|dancar|fotografar|costurar|bordar|correr|passear)\b/;
  // Só recuperar gostos explícitos em passatempos conhecidos. Nunca devolver
  // texto livre ou recorrer a um perfil, a uma nota ou a uma resposta do modelo.
  const tastes = {
    ler: ['romances policiais', 'romances', 'policiais', 'poesia', 'fantasia', 'contos', 'ficção científica', 'banda desenhada', 'livros de aventuras'],
    ouvir: ['jazz', 'fado', 'rock', 'pop', 'música clássica', 'música portuguesa'],
    tocar: ['guitarra', 'piano', 'violino', 'bateria', 'flauta']
  };
  const preference = s => /^(?:afinal |na verdade )?(?:eu )?(?:gosto(?: muito)? de|adoro|prefiro|ja nao gosto de|nao gosto de) (ler|ouvir|tocar) (.+)$/.exec(s);
  function groundedReply({ message, history, mode }, phrases) {
    if (mode === 'desabafo') return '';
    const s = norm(message), previous = history.map(pair => pair.user.includes('?') ? '' : norm(pair.user));
    const taste = preference(s);
    if (taste && !message.includes('?') && !s.includes('nao gosto') && tastes[taste[1]].some(name => norm(name) === taste[2])) {
      return history.at(-1)?.assistant === phrases.taste ? phrases.tasteMore : phrases.taste;
    }
    const query = /^(?:(?:o que|de que) (?:e que )?(?:eu )?gosto de (ler|ouvir|tocar)|de que (?:tipo|genero) de (livros|musica|instrumentos) (?:e que )?(?:eu )?gosto)$/.exec(s);
    if (query) {
      const verb = query[1] || { livros: 'ler', musica: 'ouvir', instrumentos: 'tocar' }[query[2]];
      const last = previous.map(preference).reverse().find(match => match?.[1] === verb);
      const known = last && !last[0].includes('nao gosto') && tastes[verb].find(name => norm(name) === last[2]);
      return known ? 'Gostas de ' + verb + ' ' + known + '.' : phrases.unknownTaste;
    }
    if (hobby.test(s) && !/\b(?:nao|nem|nunca|mas)\b/.test(s) && !message.includes('?')) return phrases.hobby;
    if (previous.some(t => hobby.test(t))) {
      if (/\b(?:tempo|momento|bocadinho) (?:so )?para mim$/.test(s)) return phrases.hobbyTime;
      if (/^e se (?:eu )?(?:tentasse|experimentasse|comecasse)\b.*\bminutos\b/.test(s)) return phrases.hobbyTry;
    }
    const drawing = t => {
      const m = art.exec(t);
      return m && colours.test(m[2]) && !/\b(?:nao|nunca|nem|talvez|ou|historia)\b/.test(t) ? m : null;
    };
    if (!message.includes('?') && drawing(s)) return history.at(-1)?.assistant === phrases.art ? phrases.artMore : phrases.art;
    const question = /^(?:e )?(?:de que cor (?:e|era|ficou)|qual (?:e |era )?a cor d[ao]) (?:[oa] )?(?:meu |minha )?([a-z]+)$/.exec(s);
    const corrected = message.includes('?') ? '' : correction.exec(s)?.[1];
    if (!question && !colours.test(corrected)) return '';
    let subject, colour;
    for (const t of previous) {
      const painted = drawing(t), revised = correction.exec(t)?.[1];
      if (painted) {
        subject = painted[1];
        if (subject === question?.[1]) colour = painted[2];
      } else if (colours.test(revised) && subject === question?.[1]) colour = revised;
      else subject = null;
    }
    if (!question) return subject ? phrases.corrected : '';
    if (colour) return 'Era ' + (colour === 'lilas' ? 'lilás' : colour) + '.';
    return phrases.unclear;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { validRequest, validAnswer, fresh, risk, groundedReply };
    return;
  }
  if (location.protocol !== 'http:' || location.hostname !== '127.0.0.1' ||
      new URLSearchParams(location.search).get('companhia') !== 'local') return;
  const control = text => {
    const s = norm(text).replace(/^(?:ola |oi )?(?:nuvem )?/, '').replace(/ por favor$/, '')
      .replace(/\bi a\b/g, 'ia').replace(/^(podes )?(des)?activ/, '$1$2ativ')
      .replace(/^podes (ativar|ligar|desligar|desativar) /, (_, verb) => verb.slice(0, -1) + ' ');
    if (/^(?:ativa|liga|quero (?:ativar|ligar)) (?:a )?(?:ia|i a|inteligencia artificial)(?: local)? (?:no|para o) desabafo$/.test(s)) return 'confide-on';
    if (/^(?:desativa|desliga|quero desligar) (?:a )?(?:ia|i a|inteligencia artificial)(?: local)? (?:no|do) desabafo$/.test(s)) return 'confide-off';
    if (/^(?:ativa|liga|abre|quero ativar|quero ligar|inicia|vamos iniciar) (?:a )?(?:conversa livre|ia local)$/.test(s)) return 'on';
    if (/^(?:desativa|desliga|termina|fecha|para|quero desligar) (?:a )?(?:conversa livre|ia local)$/.test(s)) return 'off';
    return '';
  };
  // Para pedidos curtos com fala já revista, conservar a voz mesmo com a IA ligada.
  // Uma frase com mais pormenores pode precisar de uma resposta nova.
  const familiar = text => /^(?:estas ai|ouves me|estas a ouvir me|posso falar contigo|preciso de falar contigo|como te correu o dia|como foi o teu dia|como estas tu|e tu|queres ser minha amiga|podes ser minha amiga|quem es tu|conta me uma piada|estou (?:mesmo |muito )?(?:cansada|triste|sozinha|de rastos)|passei a noite em branco|foi pessima|acho que falhei|espera|um momento)$/.test(norm(text).replace(/^nuvem /, ''));
  const refusal = text => /^(?:nao|nao guardes|nao obrigada|cancela|cancelar|esquece|apaga|deixa estar)(?: por favor)?$/.test(norm(text));
  const creative = text => {
    const s = norm(text);
    return !/\b(?:bebe|provou|dei|comeu|demos|regista|registar|anota|guarda|aponta|almocou|lanchou|jantou|papa|refeicao)\b/.test(s) &&
      /\b(?:historia|conto|poema|poesia|personagem|a cor|pintar|pintura|desenhar|desenho|costura|costurar|artesanato|ceramica|passatempo|fotografia|jardinagem|ler|musica|piano|guitarra|cinema|escrever um livro|aprender ingles)\b/.test(s);
  };
  function create() {
    let history = [], pending = null, expiry = null, enabled = false, confiding = false;
    const forget = () => { history = []; clearTimeout(expiry); };
    const follows = () => !!history.length && /\?$/.test(history.at(-1).assistant);
    const cancel = () => { pending?.abort(); pending = null; };
    const toggle = (value, privateMode = false) => {
      cancel(); forget(); enabled = value; confiding = enabled && privateMode;
    };
    const keep = (user, assistant) => {
      history = [...history, { user, assistant }].slice(confiding ? -1 : -3);
      clearTimeout(expiry);
      expiry = setTimeout(forget, confiding ? 90000 : 300000);
      return assistant;
    };
    const ask = async (message, current) => {
      const body = confiding ? { message, history, mode: 'desabafo' } : { message, history };
      if (!enabled || !validRequest(body)) return null;
      cancel();
      const local = groundedReply(body, window.DiaryNuvem.PHRASES.company);
      if (local && current() && validAnswer(local)) return keep(message, local);
      const request = pending = new AbortController();
      const timeout = setTimeout(() => request.abort(), 25000);
      try {
        // Com no-referrer o WebKit envia Origin: null em modo same-origin.
        // Fixar o destino local, sem redirecionamentos. O servidor exige a origem exata.
        const response = await fetch(location.origin + '/__nuvem/conversa', {
          method: 'POST', credentials: 'omit', cache: 'no-store', mode: 'cors', redirect: 'error',
          headers: { 'Content-Type': 'application/json', 'X-Petit-Nuvem': 'conversa-local' },
          body: JSON.stringify(body), signal: request.signal
        });
        if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) return null;
        const result = await response.json();
        if (request.signal.aborted || pending !== request || !current() || !keys(result, ['text']) || !fresh(result.text, body)) return null;
        return keep(message, result.text);
      } catch { return null; }
      finally { clearTimeout(timeout); if (pending === request) pending = null; }
    };
    return { ask, cancel, follows, forget, toggle, control, risk, journal, creative, refusal, familiar, active: () => enabled, busy: () => !!pending };
  }
  window.NuvemLivre = { create };
})();

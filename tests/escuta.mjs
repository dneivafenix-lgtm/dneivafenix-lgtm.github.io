// No desabafo a resposta só pode reutilizar o que a mãe disse e vocabulário de escuta.
// Limite lexical conservador, não é uma verificação do sentido de cada frase.
const words = text => text.toLocaleLowerCase('pt-PT').match(/\p{L}+/gu) || [];
const common = new Set(words(`
a à ao aos as às o os um uma uns umas de da do das dos desse desta este esta essa esse isso isto
com contigo sem para pela pelo por na no nos nas em num numa e mas ou porque quando se só não
eu tu te tua teu teus tuas ti me que é és foi ser sido seja há está estás estava estavas sentes
sentir sentires sentiste sentido percebo compreendo imagino entendo oiço ouço ouvir
escutar escuto estou aqui parece parecer deve ter teres tens tinhas tiveste tivesse fosse fica ficar faz ficares
fazer fizeste custa custar muito tão mesmo bem mais menos pouco assim como tudo nada tanto
tanta tantas tantos vezes ainda também ninguém nem sempre nisso desses disso
difícil duro dura pesado pesada dói doer magoa fácil cansativo cansativa desgastante
compreensível importante natural normal legítimo legítima complicado complicada intenso intensa
sentimento sentimentos falta tempo momento momentos esforço esforços descanso espaço
sinto obrigada partilhares comigo contar contares dizer dizeres falares vontade consigo dar
querer quereres estar estares poder poderes conseguir conseguires conseguiste era
precisar precisares tido custou doloroso dolorosa frustrante válido válida
bom boa alegria feliz felicidade contente alívio leve bonito bonita pequeno pequena
encontraste encontrar haver traz trouxe saudade saudades fazeres quanto quão
demais dia parte partilhar partilhaste possas pareceu mesma queres
`));
// Palavras próximas só entram quando a mãe introduziu o tema.
const related = [
  'desenho desenhar desenhei desenhaste desenhares',
  'risos rir gargalhada gargalhadas riste sorri sorrir sorriso rires riso rimos',
  'descansar descanso descansei descansaste pausa respirar fôlego correr parar minuto',
  'reparar reparou repararam invisível vista reconhecida reconhecer reconhecido reconhecimento',
  'sozinha carregar solidão sobrecarga sobrecarregada organizar organizares lidar conta',
  'dormir sono dormi dormiste dormires'
].map(words);

export function grounded(text, { message, history }) {
  if (!/^[\p{L}, ’'—-]+[.…]$/u.test(text)) return false;
  const tokens = words(text);
  if (!tokens.length || tokens.length > 22 || tokens.join(' ') === words(message).join(' ')) return false;
  if (/^(?:tudo bem que|é normal|é só|tens de|tens que|devias|deves|não fiques|não chores|eu também|o teu silêncio)\b/iu.test(text)) return false;
  const heard = new Set(words([message, ...history.map(p => p.user)].join(' ')));
  const extra = new Set(related.filter(group => group.some(word => heard.has(word))).flat());
  return tokens.every(word => common.has(word) || heard.has(word) || extra.has(word));
}

// Frases revistas para quando o modelo se afasta do relato.
export function listeningFallback({ message, history }) {
  const s = words(message).join(' ');
  const suggestions = [];
  if (!/\b(não|nem|nunca|sem|mas|fingi|forçada|nervos|triste|chorar)\b/u.test(s)) {
    if (/\b(dei uma gargalhada|ri me tanto|fartei me de rir|consegui rir|melhor do dia foi (?:dar uma gargalhada|rir))\b/u.test(s))
      suggestions.push('Que bom teres tido esse momento de riso.');
    if (/\b(fiquei tão feliz|estou tão contente|que alegria|foi o melhor do dia)\b/u.test(s))
      suggestions.push('Que bom ouvir-te assim.');
  }
  if (/\b(farta|cansada|esgotada)\b.*\btudo sozinha\b/u.test(s))
    suggestions.push('Ter de tratar de tudo sozinha pode ser mesmo cansativo.');
  if (/\b(farto|cansado|esgotado)\b.*\btudo sozinho\b/u.test(s))
    suggestions.push('Ter de tratar de tudo sozinho pode ser mesmo cansativo.');
  if (/\b(ri me|rir|riso|gargalhada)\b.*\b(nervos|para não chorar)\b/u.test(s))
    suggestions.unshift('Por vezes o riso é a maneira que encontramos de aguentar um momento difícil.');
  if (/\b(fingi|fiz de conta)\b/u.test(s))
    suggestions.push('Deve ter custado esconder o que sentias.');
  if (/\b(perguntar|perguntasse|perguntou) como (estou|estava)\b/u.test(s))
    suggestions.push('Faz falta que alguém se lembre de perguntar por ti.');
  if (/\b(não quero conselhos|só precisava de dizer|só quero que me ouças)\b/u.test(s))
    suggestions.push('Estou aqui a ouvir-te, sem te dizer o que fazer.');
  if (/\bconsegui\b.*\bsem pressas\b/u.test(s) && !/\b(não|nem)\b/u.test(s))
    suggestions.push('Que bom teres conseguido fazer isso ao teu ritmo.');
  if (/\b(queria|gostava de) ter mais tempo para mim\b/u.test(s))
    suggestions.push('Percebo essa vontade de teres um bocadinho de tempo só para ti.');
  if (/\b(ninguém reparou|ninguém nota|ninguém viu|passou despercebido)\b/u.test(s))
    suggestions.push('É difícil sentir que isso passou despercebido.');
  if (/\b(nem tive|não tive|sem ter) (?:sequer )?(?:um minuto|tempo) para mim\b/u.test(s))
    suggestions.push('Custa não teres tido um momento só para ti.');
  if (!/\b(não|nem)\b/u.test(s) && /\b(tenho saudades|sinto falta)\b/u.test(s))
    suggestions.push('Percebo que sintas essa falta.');
  if (/\b(só me apetece ficar em silêncio|prefiro o silêncio|não quero falar)\b/u.test(s))
    suggestions.push('Está bem, podemos ficar em silêncio.');
  suggestions.push('Se quiseres continuar, estou a ouvir.', 'Obrigada por partilhares isso comigo.');
  return suggestions.find(text => text !== history.at(-1)?.assistant);
}

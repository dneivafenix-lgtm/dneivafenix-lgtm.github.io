// O mesmo diálogo escrito e com IDs de gravações simulados. Não toca áudio.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { ROOT, ok } = require('./lib');

function conversation(recorded) {
  const ctx = vm.createContext({ window: {} });
  const load = name => vm.runInContext(fs.readFileSync(path.join(ROOT, name + '.js'), 'utf8'), ctx);
  load('foods');
  load('nuvem');
  const nv = ctx.window.DiaryNuvem, foods = ctx.window.DiaryFoods.foods;
  const { clip, canPlay } = nv;
  const ids = new Map(Object.entries(nv.PHRASES.company).map(([key, text]) => [text, 'companhia-' + key]));
  if (recorded) {
    nv.clip = text => ids.get(text) || clip(text);
    nv.canPlay = id => [...ids.values()].includes(id) || canPlay(id);
  }
  load('nuvem-companhia');
  return (turns, quiet = false) => {
    const chat = ctx.window.DiaryCompanion.create();
    if (quiet) chat.setPrivate(true);
    return turns.map(message => {
      const parsed = nv.parse(message, foods);
      parsed.doubt = nv.doubt(message, foods, parsed);
      const text = chat.respond(message, parsed, 14)?.text;
      chat.remember(nv.clip(text), text);
      return ids.get(text)?.slice('companhia-'.length) || clip(text);
    });
  };
}

module.exports = async () => {
  const written = conversation(false), spoken = conversation(true);
  for (const [name, prompts, expected, quiet] of [
    ['tristeza', ['Não estou cansada, estou triste.', 'É isso.'], ['low', 'lowAgain']],
    ['desabafo', ['Não estou cansada, estou triste.', 'É isso.'], ['low', 'lowAgain'], true],
    ['companhia', ['És a minha única amiga.', 'Só tu me compreendes.'], ['bond', 'bondAgain']],
    ['não insiste', ['O que te faz rir?', 'O que te faz rir?'], ['laugh', 'hear']],
    ['nova pergunta', ['Ninguém reparou.', 'É isso.'], ['unseen', 'unseenAgain']],
    ['pausa nas piadas', ['Conta-me uma piada.', 'Outra.', 'Mais uma.', 'Outra piada.', 'Outra.'],
      ['chat-joke-1', 'chat-joke-2', 'wool', 'drizzle', 'break']]
  ]) {
    const a = written(prompts, quiet), b = spoken(prompts, quiet);
    ok(a.join('|') === expected.join('|') && b.join('|') === a.join('|'),
      'Zara · ' + name + ' segue a mesma sequência com balão ou gravação (' + a.join(',') + ' / ' + b.join(',') + ')');
  }
};

# Testes da app

Testes automáticos que abrem a app num iPhone 13 simulado (Playwright + Chromium) e confirmam que o essencial funciona.
A app não usa estes ficheiros: não estão no `sw.js` nem no `index.html`.

## Correr

```sh
node tests/run.js                 # todos (cerca de 1 minuto)
node tests/run.js nuvem instalar  # só alguns (pelo início do nome do ficheiro)
```

Precisa do Node e do Playwright com o Chromium. Numa sessão do Claude Code na nuvem já estão instalados. Noutro computador:
`npm i -g playwright && npx playwright install chromium`.

O `run.js` serve a pasta do repositório num endereço local, por isso não é preciso abrir nenhum servidor à parte.
Sai com erro (código 1) se algum teste falhar e lista os que falharam.

## O que cada ficheiro testa

| Ficheiro | O que confirma |
| --- | --- |
| `ficheiros.test.js` | Sem browser. Os ficheiros da cache do `sw.js` existem; todos os scripts do `index.html` estão na cache; todas as fotos (alimentos, como servir, receitas) existem; cada frase gravada da nuvem tem o seu `.mp3`; os clipes animados e as caras existem; en/es/fr têm todas as chaves do pt (exceto as da nuvem, que só fala português); se mudaram ficheiros servidos em relação ao `main`, a versão da cache subiu. |
| `arranque.test.js` | Primeira vez: aparece o arranque. Com registos, nos 4 idiomas: os separadores abrem sem erros, sem ficheiros em falta e sem «undefined». |
| `instalar.test.js` | Pedido para pôr a app no ecrã principal (iPhone, Android, já instalada, menos de 3 registos, máximo de 3 pedidos) e a cópia de segurança aos 7 dias no iPhone sem a app. |
| `nuvem.test.js` | A nuvem abre, responde com gravações que existem, só guarda uma refeição depois do «sim», não guarda depois do «não», mostra o SNS 24 e o 112 num pedido de ajuda, e fica parada com «reduzir movimento». |
| `caderno.test.js` | «O caderno da nuvem» abre do ecrã da nuvem e das Definições; corrigir o nome fica guardado; esquecer o cansaço ou uma recusa faz a nuvem deixar de falar disso (a recusa fica no diário); «Esquecer tudo» pede confirmação; com a memória desligada não guarda nada nem fala de outros dias; notas do modo IA; «reduzir movimento» e sem deslizar de lado a 390 e 375 px. |

## Escrever um teste novo

Criar `tests/<nome>.test.js` que exporta `async ({ browser, base }) => { … }`. Em `lib.js`:
- `open(browser, base, { st, device, init, ctx })` abre a app já com o acesso dado; `st` é o estado guardado (`state(extra, n)` faz uma mãe com `n` refeições; `null` = primeira vez); `page.errs` junta erros de JavaScript e ficheiros que faltam.
- `ok(condição, 'frase')` conta o resultado.
- `sheet(page)` dá o texto do painel de baixo; `saved(page)` dá o estado guardado.

Os testes nunca usam o código de acesso: entram com `pn-gate-ok` no `localStorage`.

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
| `visual.test.js` | Visual 2.0: o topo do «Hoje» (céu de nuvens, nuvem e frase do dia em português, relance, botão de registo), a Gilda Display carregada da app, a nuvem do canto que espera, os outros idiomas sem a nuvem, o modo escuro e o «reduzir movimento». «Hoje» numa só tela: sem deslizar a 390×844, 390×664 e 375×667, nos 4 idiomas, com e sem registos de hoje, com a frase mais comprida e dois bebés; as folhas do calendário, do dia, «Para ti hoje» e «Mais»; nenhum elemento com scroll horizontal nos separadores e nas folhas. |
| `movimento.test.js` | A nuvem viva: festa na cabeça, festas contínuas, cócegas na barriga, dois toques (saltinho) e deslizar rápido (cambalhota) são reconhecidos; um toque simples continua a ser «falar»; a boca e o corpo seguem o ritmo da gravação (`nuvem-env.js`); o ciclo de animação pára com a nuvem parada, depois de falar e com o separador escondido; com «reduzir movimento» não há gestos, molas nem ciclo. |
| `nuvem.test.js` | A nuvem abre (pelo topo do «Hoje»), responde com gravações que existem, só guarda uma refeição depois do «sim», não guarda depois do «não», mostra o SNS 24 e o 112 num pedido de ajuda, e fica parada com «reduzir movimento». Tira-dúvidas (ficha do alimento, guia, «isso é com o pediatra», pergunta que não conhece), acordar a nuvem na primeira vez (manter o dedo, toque curto, botão), pergunta do dia (um toque, `pn-nuvem-me`, lembrança no dia seguinte, só em português) e a semana contada pela nuvem. |

## Escrever um teste novo

Criar `tests/<nome>.test.js` que exporta `async ({ browser, base }) => { … }`. Em `lib.js`:
- `open(browser, base, { st, device, init, ctx })` abre a app já com o acesso dado; `st` é o estado guardado (`state(extra, n)` faz uma mãe com `n` refeições; `null` = primeira vez); `page.errs` junta erros de JavaScript e ficheiros que faltam.
- `ok(condição, 'frase')` conta o resultado.
- `sheet(page)` dá o texto do painel de baixo; `saved(page)` dá o estado guardado.

Os testes nunca usam o código de acesso: entram com `pn-gate-ok` no `localStorage`.

## Ritmo da voz da nuvem

Quando entra ou muda uma gravação em `audio/nuvem/`, correr `python3 tests/nuvem-env.py` (precisa de `ffmpeg` e `numpy`): refaz o `nuvem-env.js`, o volume de cada gravação de 50 em 50 ms, que a boca e o corpo da nuvem seguem. O `ficheiros.test.js` falha se faltar alguma.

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
| `visual.test.js` | Visual 2.0: o topo do «Hoje» sobre o mundo da ilha (frase do dia em português, nome e idade), o «Adicionar» na gaveta, a Gilda Display carregada da app, a nuvem do canto que espera, os outros idiomas sem a nuvem a conversar, o modo escuro e o «reduzir movimento». «Hoje» numa só tela: sem deslizar a 390×844, 390×664 e 375×667, nos 4 idiomas, com e sem registos de hoje, com a frase mais comprida e dois bebés; as folhas do calendário, do dia, «Para ti hoje» e «Mais» (com a gaveta aberta); nenhum elemento com scroll horizontal nos separadores, na gaveta e nas folhas. |
| `ilha.test.js` | A ilha da nuvem: todos os alimentos de `foods.js` caem num dos 24 objetos da horta; cada grupo tem imagem e casa fixa dentro do mundo, as 10 plantas ficam na horta e `DIM` bate com o tamanho de cada imagem; as imagens existem e não se pré-carregam no `sw.js`; a folha da ilha (aberta em «Mais»; sem alimentos ainda não há linha) com 2, 15 e todos os alimentos mostra os objetos, os marcos (ilha e céu) e as estrelas certas, tudo dentro da cena e sem deslizar de lado; tocar num objeto diz o grupo e quantos alimentos já provou; o que é novo brota uma vez (no «Hoje») e a folha não o repete; nunca murcha; «reduzir movimento» e escuro. Ilha viva: há animação com movimento normal (só `transform`/`opacity`), saltinho de mola ao tocar, o ciclo pára ao fechar a folha e nada mexe com «reduzir movimento». Vida: regador, flores, cesto, joaninha, presente no dia de um marco, neve em dezembro, pás do moinho a rodar, chuva (num dia de chuva), borboleta e coelhinho; com poucos grupos só o que já nasceu; sem neve, coelhinho, borboleta nem chuva com «reduzir movimento». Com a folha aberta, o mundo do «Hoje» fica em pausa. |
| `mundo.test.js` | O mundo no «Hoje» (como o planeta do Tolan): o céu em ecrã inteiro, a ilha grande ao meio e a nuvem na clareira, entre o topo e a gaveta; uma só nuvem (sem a do topo nem a do canto); sem deslizar a 390×844, 390×664 e 375×667 nos 4 idiomas com a ilha cheia e a frase mais comprida; tablets (820×1180, 1024×1366, 1366×1024) com a ilha maior e a gaveta ao centro (≤ 560 px). A gaveta: a meio (refeições e «Adicionar»), aberta pela pega, por arrastar ou pelo teclado («Para ti hoje» e os três botões), em baixo (só o «Adicionar», a ilha cresce e fica toda à vista), com `aria-expanded` e `inert`, lembrada na sessão. Tocar numa planta abre um balão com os alimentos provados e o dia do primeiro; num marco, o que é; tocar fora ou Esc fecha; áreas de toque de 40 px. A nuvem abre a conversa em português (também a da 1.ª vez cresce dali); nos outros idiomas só mostra quem é. Parallax ao arrastar pelo céu; o que nasceu brota uma vez; a nuvem salta ao registar uma refeição; de noite a lua e a nuvem a dormir; mãe nova com a ilha vazia; ciclo em pausa com folha ou conversa e parado noutro separador; «reduzir movimento» tudo parado; um dia que não é hoje fica com o ecrã de antes. |
| `decorar.test.js` | «Decorar a ilha»: catálogo (`ilha.js > DECO`), regras para ganhar enfeites, zonas (relva, céu, ar, árvore, lago), `fits`/`freeSpot` e casas fixas dentro da relva. No browser: botão «✎ Decorar» e entrada na folha da ilha; caixa em grelha (sem deslizar de lado) com os bloqueados e como se ganham; pôr, arrastar, sítio inválido (lago) a vermelho e volta, menu (virar, tamanho, cor das flores, guardar), desfazer, mexer os objetos da horta (nunca sair), peixe só no lago, nome da ilha (24 letras) na placa, guardar ao recarregar, «Repor» com confirmação, passarinho na árvore e balão no céu, aviso de enfeite novo e frase da nuvem, pinça, arrastar e dois toques para zoom, sem deslizar a 390×844 e 375×667 nos 4 idiomas e «reduzir movimento». |
| `zonas.test.js` | Zonas da ilha (protótipo): «Adicionar» e as refeições vazias levam à horta (viagem suave nas 3 primeiras visitas, ≤ 700 ms, depois ≤ 300 ms; só `transform`/`opacity` com ease-out; um toque salta para o fim). A horta grande (`img/ilha/zonas/horta-grande.webp`, maior do que o ecrã) desliza só na vertical: cada planta no seu montinho e o nome inteiro na placa desenhada (Gilda, ≥ 12 px, 4 idiomas, iPhone 13 e SE), sementes (`semente-1|2`) para o que ainda não nasceu, a nuvem a seguir pelo caminho com atraso (só transform), no fim a quinta, o pomar e «Mais opções»; a bandeja pequena (refeição, cesto, «Todos os alimentos»); escolher de vários grupos e guardar (igual a `addFoods`); «‹ Ilha» e Esc. A casinha (`casinha-grande.webp`) cabe na altura da cena e arrasta-se para o lado (câmara com balanço, presa nas pontas; sem balanço com «reduzir movimento»): entra-se pela mesa com a nuvem no banquinho (`nuvem-escreve.webp`: respira; abana a escrever enquanto a mãe escreve), a estante abre as páginas do Diário («Os teus dias» nas primeiras visitas; também pelo teclado), o berço baloiça; o caderno por baixo e o aviso «Guardado» nunca tapa os botões. |
| `nuvem.test.js` | A nuvem abre (pelo topo do «Hoje»), responde com gravações que existem, só guarda uma refeição depois do «sim», não guarda depois do «não», mostra o SNS 24 e o 112 num pedido de ajuda, e fica parada com «reduzir movimento». |

## Escrever um teste novo

Criar `tests/<nome>.test.js` que exporta `async ({ browser, base }) => { … }`. Em `lib.js`:
- `open(browser, base, { st, device, init, ctx })` abre a app já com o acesso dado; `st` é o estado guardado (`state(extra, n)` faz uma mãe com `n` refeições; `null` = primeira vez); `page.errs` junta erros de JavaScript e ficheiros que faltam.
- `ok(condição, 'frase')` conta o resultado.
- `sheet(page)` dá o texto do painel de baixo; `saved(page)` dá o estado guardado.

Os testes nunca usam o código de acesso: entram com `pn-gate-ok` no `localStorage`.

# Imagens da ilha da nuvem e do céu

De onde vêm as imagens de `img/ilha/` e `img/ceu/` (folha «A ilha de …», `openIsle` em `app.js`).

- **Feitas no Artlist, no browser** (conta do Diogo), com o Nano Banana 2 Lite e o modo «Unlimited» ligado (sem gastar créditos), 1:1, uma por pedido.
- **Estilo peluche/feltro**, o mesmo da nuvem: lã feltrada em tons pastel, luz suave de estúdio, um só objeto inteiro ao centro, **sem cara** (só a nuvem tem olhos e boca), sem texto.
- **Fundo verde liso (#00FF00)**, recortado depois com o **rembg (modelo BiRefNet)**; recorte à justa e exportação em `.webp` com transparência.
- Tamanhos: a ilha (`ilha.webp`) com 845 px de largura (o tamanho do original; a miniatura `ilha-mini.webp` do «Hoje» tem 128 px), os objetos da horta e os marcos com 192 px no lado maior, a estrela com 96 px.
- Os PNG grandes ficaram fora do repositório (na pasta de trabalho do Claude Code); se for preciso outro tamanho, pedir de novo ou gerar outra vez com o mesmo estilo.

Ficheiros e onde aparecem:

| pasta | ficheiros | onde |
|---|---|---|
| `img/ilha/` | `ilha.webp`, `ilha-mini.webp` | a ilha (folha) e a entrada no «Hoje» e em «Mais» |
| `img/ilha/` | `horta-<grupo>.webp` (24) | um por grupo de alimentos já provado (mapa em `ilha.js`) |
| `img/ilha/` | `marco-casinha`, `marco-baloico`, `marco-moinho`, `marco-balao-ar` | marcos dos 10, 25, 75 e 100 alimentos |
| `img/ceu/` | `estrela`, `sol`, `lua` | uma estrela por alimento novo (até 50); sol de dia, lua das 22h às 6h |
| `img/ceu/` | `balao`, `passarinho`, `arco-iris`, `papagaio`, `estrela-cadente` | marcos dos 10, 25, 50, 75 e 100 alimentos |

Para trocar uma imagem basta substituir o ficheiro com o mesmo nome (e, se a proporção mudar muito, o tamanho em `ilha.js > DIM`). Não é preciso pô-las no `sw.js`: ficam na cache depois de vistas.

# Imagens da ilha da nuvem e do céu

De onde vêm as imagens de `img/ilha/` e `img/ceu/` (o mundo do «Hoje» em ecrã inteiro, `worldBuild` em `app.js`, e a folha «A ilha de …», `openIsle`).

- **Estilo peluche/feltro**, o mesmo da nuvem: lã feltrada em tons pastel, luz suave de estúdio, vista de três quartos um pouco de cima, **sem cara** (só a nuvem tem olhos e boca), sem texto.
- **O mundo** (`ilha.webp`, dez/2026): uma ilha de peluche a flutuar numa nuvem, com uma horta com cerca à esquerda (5 regos), um caminho creme que sobe até uma clareira redonda ao meio (é aí que mora a nuvem), um lago com nenúfares à direita, um monte com duas árvores ao fundo e uma árvore grande à direita (para o baloiço). PNG transparente de 4992×3328, recortado (transparência > 60) e reduzido para **1200 px** de largura (webp, qualidade 80); a miniatura `ilha-mini.webp` (128 px) da linha em «Mais» sai da mesma imagem.
- **Os objetos** (36 PNG transparentes de 2048×2048, um objeto ao centro): recortados à justa e reduzidos para **240 px** no lado maior (webp, qualidade 82). As 10 plantas da horta têm o seu montinho de terra; as árvores, a bananeira, a bilha, o ninho, o cesto do pão e o galinheiro têm um tufo de relva por baixo.
- O script de conversão (Pillow) e os PNG grandes ficaram fora do repositório (na pasta de trabalho do Claude Code). Se for preciso outro tamanho, gerar de novo com o mesmo estilo e converter da mesma maneira.
- As imagens do céu (`img/ceu/`), o baloiço e o balão de ar quente são da primeira versão (Artlist no browser, Nano Banana 2 Lite com «Unlimited», fundo verde recortado com o rembg/BiRefNet, 192 px).

Ficheiros e onde aparecem (lugares e tamanhos em `ilha.js`):

| pasta | ficheiros | onde |
|---|---|---|
| `img/ilha/` | `ilha.webp`, `ilha-mini.webp` | o mundo (o «Hoje» e a folha) e a entrada em «Mais» |
| `img/ilha/` | `planta-cenoura`, `-abobora`, `-batata`, `-brocolos`, `-courgette`, `-ervilhas`, `-tomate`, `-espinafres`, `-morango`, `-melancia` | os 10 grupos da horta, nos regos (`HOME`) |
| `img/ilha/` | `arvore-maca`, `-pera`, `-abacate`, `-laranja`, `-pessego`, `-oliveira`, `planta-banana` | fruta e azeite: no monte, na relva do fundo e dos lados |
| `img/ilha/` | `cesto-pao`, `planta-trigo`, `planta-milho`, `ninho-ovos`, `peixe-salto`, `galinheiro`, `bilha-leite` | pão, cereais, arroz/milho, ovo, peixe (no lago), carne (galinheiro) e lácteos |
| `img/ilha/` | `casinha`, `marco-baloico`, `moinho-corpo` + `moinho-pas`, `marco-balao-ar` | marcos dos 10, 25, 75 e 100 alimentos (as pás do moinho rodam à parte) |
| `img/ilha/` | `regador`, `flores`, `cesto`, `presente`, `joaninha`, `borboleta`, `coelhinho`, `nuvem-chuva`, `floco-neve` | a vida da ilha (enfeites: `LIFE` em `ilha.js`) |
| `img/ceu/` | `estrela`, `sol`, `lua` | uma estrela por alimento novo (até 50); sol de dia, lua das 22h às 6h |
| `img/ceu/` | `balao`, `passarinho`, `arco-iris`, `papagaio`, `estrela-cadente` | marcos dos 10, 25, 50, 75 e 100 alimentos |

Lugares: `ilha.js > HOME` (casa fixa de cada grupo), `MARCO_SPOT`, `NUVEM` e `LIFE` usam `[x, y, largura]` em frações da imagem da ilha, com (x, y) no pé da coisa (o meio da base). Se o mundo mudar, os lugares têm de ser medidos outra vez sobre a imagem nova.

Para trocar uma imagem basta substituir o ficheiro com o mesmo nome e pôr o tamanho novo em `ilha.js > DIM` (o `tests/ilha.test.js` confirma que bate certo). Não é preciso pô-las no `sw.js`: ficam na cache depois de vistas.

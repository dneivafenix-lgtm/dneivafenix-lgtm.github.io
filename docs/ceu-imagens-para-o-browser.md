# Imagens do céu que cresce: tarefa para o Claude no browser (Artlist)

Colar isto no Claude que controla o Chrome do Diogo. São 8 imagens pequenas para o céu do topo do «Hoje»: a estrela, o sol, a lua e os 5 elementos dos marcos. Hoje a app mostra desenhos simples; estas imagens substituem-nos.

## Como fazer

1. Abrir o Artlist no Chrome (conta do Diogo, já com sessão iniciada) e ir à geração de imagens.
2. Modelo **Nano Banana 2 Lite**, com o modo **«Unlimited»** ligado. Se não aparecer «Unlimited», **parar e avisar o Diogo**: assim gasta créditos.
3. Proporção **1:1**. Uma imagem por pedido.
4. Antes de cada pedido, colar o **estilo base** e depois a frase do elemento.
5. **Ver cada imagem antes de guardar.** Tem de ser um só objeto, inteiro, ao centro, com margem à volta, sobre fundo liso (para se recortar bem). Sem caras, sem olhos, sem texto. Se sair com cara, com vários objetos ou cortado, gerar outra vez. Ao fim de 3 tentativas, saltar e anotar.
6. Descarregar em PNG e dar o nome exato da coluna «ficheiro». No fim, pôr todas numa pasta do Drive «Céu app», partilhada com dneivafenix@gmail.com, e avisar o Diogo. O Claude Code recorta o fundo, passa-as a `.webp` e põe-nas na app.

**Estilo base (colar sempre primeiro):**
> A single small handmade plush toy made of soft white and pastel wool felt, needle-felted texture, same style as a fluffy white plush cloud with a light blue knitted scarf, soft studio light, gentle shadow, centered, whole object visible with empty margin around it, on a plain flat pure green (#00FF00) background for easy cut-out, square 1:1, no face, no eyes, no text, no hands, no people, no logos.

Só a nuvem tem cara: os elementos do céu **não têm olhos nem boca**.

## As 8 imagens

| ficheiro | nome na app | aparece | frase a juntar ao estilo base |
|---|---|---|---|
| estrela.png | `star` | uma por cada alimento novo | A small four-pointed star plush in warm golden-yellow felt, slightly puffy, simple shape. |
| sol.png | `sun` | de dia, desde o 1.º alimento | A small round sun plush in warm yellow felt with short soft felt rays all around. |
| lua.png | `moon` | à noite (22h–6h) | A small crescent moon plush in pale cream-yellow felt. |
| balao.png | `balloon` | aos 10 alimentos | A small round balloon plush in dusty pink felt with a short thin beige string hanging below. |
| passarinho.png | `bird` | aos 25 alimentos | A small chubby bird plush in light blue felt, seen from the side, tiny yellow felt beak, wings as simple felt shapes, no eyes. |
| arco-iris.png | `rainbow` | aos 50 alimentos | A small rainbow arch plush with three thick felt bands in dusty pink, warm yellow and light blue. |
| papagaio.png | `kite` | aos 75 alimentos | A small diamond-shaped kite plush in sage green felt with a short beige string tail with two tiny felt bows. |
| estrela-cadente.png | `comet` | aos 100 alimentos | A small shooting star plush: a golden-yellow felt star with a short soft tail of three felt strands in yellow, pink and light blue. |

## Depois (Claude Code)

1. Tirar o fundo verde, recortar à justa e exportar `.webp` com transparência, 192 px de lado (a estrela, 96 px), para `img/ceu/`.
2. Em `config.js > sky.images`, juntar cada ficheiro pelo «nome na app», por exemplo `{ star: 'img/ceu/estrela.webp', balloon: 'img/ceu/balao.webp' }`. Não é preciso mexer no `app.js`: o que não tiver imagem continua com o desenho.
3. Juntar os ficheiros à lista do `sw.js`, subir a cache e correr `node tests/run.js`.

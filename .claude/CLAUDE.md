# Petit Nuvem · Diário alimentar (app)

Notas para o Claude Code. Responder em português de Portugal, curto e direto. O utilizador é o Diogo; a loja é da Bárbara Simão Lopes (petitnuvem.com).

## O que é
- App web (PWA estática) publicada pelo GitHub Pages em **app.petitnuvem.com** (`CNAME`). O ramo `main` é o que está no ar.
- Ficheiros principais: `app.js` (toda a lógica e ecrãs), `config.js` (marcos, códigos, loja), `i18n.js` (pt/en/es/fr), `style.css`, `sw.js` (cache), `foods.js`, `serve.*.js` (como servir por idade), `serve-photos.js` + `img/servir/` (fotos), `recipes*.js` + `recipe-photos.js`, `gate.js` (código de acesso), `docs/`.
- Estado guardado no `localStorage` (`pn-food-diary`; acesso `pn-gate-ok`; conta `pn-account`).

## Regras de trabalho
- **Uma branch e um pull request por ideia.** Nunca fazer merge nem publicar sem o Diogo dizer («publica»).
- Sempre que mudar ficheiros servidos, **subir a versão da cache** em `sw.js` (`pn-diary-vNN`).
- Testar antes do PR (Playwright, iPhone 13, com `pn-gate-ok` no localStorage) e dizer ao Diogo o que testou.
- Textos públicos: nunca dizer que os textos de saúde foram revistos por profissionais; nunca dizer que a app está na App Store/Google Play; não mostrar preços do Premium nem o código de acesso.
- Sugestões da loja dentro da app: sem preços fixos, só nome/foto/ligação, e só artigos Mushie com stock físico.
- Códigos de desconto são criados pelo Grok na Shopify depois do OK do Diogo; a app só os mostra.
- Fotos de comida: confirmar que o corte bate com o texto de `serve.*.js` (uvas e cerejas em quartos, grão e mirtilos esmagados, nada inteiro que possa engasgar). Na dúvida, fica sem foto.

## Estado a 29/11/2026
- Publicado: novo arranque (dúvida → perguntas → «a criar o plano» → plano da 1.ª semana → conta opcional → aviso), marcos com códigos MARCO10/25/50/100, sugestões por fase, pontos de lembrete, registo rápido, e 266 de 298 fotos «como servir». Cache `pn-diary-v63`.
- Em teste, escondida: «a nuvem», uma personagem que vive na app: a nuvem de peluche com cachecol azul feita no Grok (`img/nuvem.webp` = corpo com olhos fechados, recortado do vídeo; `img/nuvem-open|happy|listen|talk|care.webp` = só a cara de cada estado, recortada da grelha de expressões do Grok e posta por cima do corpo) (`nuvem.js` = frases e regras; `nuvemArt`, `nuvemSync`, `openStage` em `app.js`; só em português). Flutua num canto em todos os ecrãs, arrasta-se, muda de cara e de movimento conforme o estado (normal e a pestanejar, contente com estrelinhas, a ouvir com ondas, a falar com a boca a mexer, carinho com coração, a dormir com «zzz»), salta quando se regista uma refeição e mostra uma frase por dia. Ao tocar abre-se em grande: a mãe fala (voz para texto do telemóvel) ou escreve, a nuvem responde num balão e só regista depois de a mãe confirmar. O papel dela é fazer companhia e dar ânimo à mãe (o registo das refeições vem em segundo lugar): cumprimenta a perguntar por ela, tem frases de apoio escritas à mão para cansaço, trabalho, tristeza, solidão, culpa, ansiedade e recusa, oferece «Respirar um minuto com a nuvem», e num pedido de ajuda a sério mostra o SNS 24 e o 112. As 69 frases fixas têm voz gravada no Artlist (voz «Zara - Soft, Professional and Gentle», Eleven v3, língua «Portuguese»; ficheiros em `audio/nuvem/<id>.mp3`, ids em `nuvem.js > clip`): se uma frase mudar, regravar o ficheiro (custa créditos, só com OK do Diogo). O resto (respostas da IA, contagens) usa a voz do telemóvel (`sayAloud`): escolhe a melhor voz pt-PT instalada, fala devagar e frase a frase, mais devagar ainda a consolar; a mãe pode experimentar outra voz. Sem servidor nem IA. Liga-se com `?nuvem=1` ou 5 toques em «Sobre o conteúdo»; para todos, `config.js > nuvem.enabled`. Antes de ligar para todos: linha na política de privacidade sobre a voz (Apple/Google).
- Em teste, dentro da nuvem: «modo IA» (botão «IA» no ecrã grande, só com o teste ligado). Quem testa cola a sua chave da API do Claude, que fica só no `localStorage` desse telemóvel (`pn-nuvem-key`); a nuvem passa a responder com o Claude (`nuvemAsk` em `app.js`, pedido direto a `api.anthropic.com`; instruções e formato da resposta em `nuvem.js > AI`; modelo em `config.js > nuvem.model`). Guarda as últimas trocas e uma pequena memória no telemóvel (`pn-nuvem-chat`, `pn-nuvem-mem`). Se a IA falhar, responde com as frases feitas. Nunca ligar isto para todas as mães: uma chave dentro da app pode ser copiada; para isso é preciso servidor.
- Faltam 32 fotos «como servir» (lista em `docs/fotos-servir.md`), 17 fotos de receitas (39–55) e a do alimento «Coelho».
- Por fazer: ícone da app (192, 512, apple-touch, maskable) quando o Diogo escolher; ideias de fidelização 3 (Premium no momento certo / Premium com kits — à espera de respostas do Grok), 4 («A semana do bebé») e 5 («Convidar uma amiga»); decidir a pergunta das alergias na família no arranque; tirar do ecrã da conta a frase «ativas o Premium neste dispositivo».
- Fotos de graça: Artlist no browser, Nano Banana 2 Lite com «Unlimited» ligado, 1:1, estilo das outras (taça ou prato creme, colher/garfo de madeira, linho bege, vista de cima e perto). Pelo conector do Artlist custa créditos: só com OK do Diogo.

A loja, o site e o marketing são tratados nas conversas do projeto «Petit Nuvem» no claude.ai.

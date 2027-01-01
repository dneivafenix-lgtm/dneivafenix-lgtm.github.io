// Textos da interface. Para um novo idioma, copie um bloco e traduza.
window.DiaryI18n = {
  pt: {
    langName: 'Português', tagline: 'Diário de introdução alimentar',
    tabToday: 'Hoje', tabFoods: 'Alimentos', tabProgress: 'Progresso', tabSettings: 'Definições', dotHint: 'tem algo por fazer', mealLate: 'ainda por registar', certKicker: 'Desafio dos 100 alimentos', certFoods: 'alimentos provados', certAlt: m => `Certificado de ${m} alimentos provados`,
    marcoTitle: m => `${m} alimentos provados!`, marcoLead: (n, m) => n ? `${n} já provou ${m} alimentos diferentes. Guarda o certificado ou partilha-o com a família.` : `Já foram ${m} alimentos diferentes. Guarda o certificado ou partilha-o com a família.`,
    certShare: 'Partilhar certificado', certSave: 'Guardar imagem', certOpen: m => `Ver o certificado de ${m} alimentos`,
    rewardKicker: 'O teu prémio', rewardText: p => `${p}% de desconto na loja Petit Nuvem para celebrar. Usa este código ao finalizar a compra:`, rewardLogin: 'Tens um prémio à espera na loja. Inicia sessão com a tua conta da loja Petit Nuvem para veres o código.', rewardLoginBtn: 'Iniciar sessão', rewardWaitDate: d => `O prémio da loja fica disponível a ${d}. Continua a registar as refeições e volta cá pelas medalhas do Progresso.`, rewardWaitCount: (n, d) => `Para o prémio da loja contam os alimentos registados nas refeições, no próprio dia ou até ${d} dias depois, com um máximo de ${n} alimentos novos por dia. Continua a registar e o prémio aparece aqui.`, rewardFine: min => `Válido em compras a partir de ${min} €, exceto kits e packs. Uma utilização por cliente. Não acumula com outros descontos.`, rewardShop: 'Usar na loja', sameYesterday: 'Igual a ontem', planDone: 'Comeu o planeado', recentFoods: 'Recentes',
    today: 'Hoje', prevDay: 'Dia anterior', nextDay: 'Dia seguinte',
    addFood: '+ Registar alimento', emptyDay: 'Ainda sem registos neste dia.',
    ageMonths: n => n === 1 ? '1 mês' : `${n} meses`, ageLine: (name, age) => `${name} · ${age}`,
    setupHint: 'Indica o nome e a data de nascimento nas Definições para ver a idade aqui.',
    search: 'Procurar alimento…', all: 'Todos', noResults: 'Nenhum alimento encontrado.',
    cat: { veg: 'Legumes', fruit: 'Fruta', grain: 'Cereais', protein: 'Proteínas', dairy: 'Laticínios', herb: 'Ervas e especiarias', other: 'Outros' },
    allergenName: { egg: 'Ovo', milk: 'Leite', peanut: 'Amendoim', nuts: 'Frutos secos', gluten: 'Glúten', fish: 'Peixe', shellfish: 'Marisco', soy: 'Soja', sesame: 'Sésamo' },
    allergenBadge: 'Alergénio', triedTimes: n => n === 1 ? 'Provou 1 vez' : `Provou ${n} vezes`, notTried: 'Ainda não provou',
    infoAllergen: a => `Alergénio comum (${a}).`,
    infoMin12: 'Não oferecer antes dos 12 meses.',
    infoChoke: 'Risco de engasgamento: oferece esmagado, moído ou cortado em pedaços pequenos, nunca inteiro.',
    history: 'Histórico', logThis: 'Registar este alimento',
    howWasIt: 'Como correu?', liked: 'Gostou', neutral: 'Assim-assim', disliked: 'Não gostou',
    suspectReaction: 'Suspeita de reação (pele, vómitos, outro)', note: 'Nota (opcional)',
    save: 'Guardar', cancel: 'Cancelar', remove: 'Apagar', close: 'Fechar', reactionFlag: 'Suspeita de reação',
    foodsTried: 'alimentos provados', byCategory: 'Por categoria', allergensTitle: 'Alergénios introduzidos',
    introduced: 'Introduzido', pending: 'Por introduzir', reactionsTitle: 'Suspeitas de reação', noReactions: 'Nenhuma suspeita registada.',
    reactionAdvice: 'Fala com o pediatra antes de voltares a oferecer estes alimentos.',
    language: 'Idioma', babyName: 'Nome do bebé', birthDate: 'Data de nascimento',
    data: 'Os meus dados e privacidade', dataNote: 'O diário fica neste dispositivo. Se ativares a cópia na conta, o perfil, os registos, as reações, as notas e os textos dos diários também ficam na conta da loja.',
    exportData: 'Exportar cópia', importData: 'Importar cópia', clearData: 'Apagar deste dispositivo',
    confirmClear: 'Apagar os diários de todos os bebés, fotos, gravações e Caderno neste navegador? Os envios vão parar. A conta e os ficheiros exportados ficam como estão. Sem cópia, não há recuperação.', importOk: 'Cópia importada.', importFail: 'Ficheiro inválido.',
    disclaimer: 'Esta app é um diário e não substitui o aconselhamento médico. As recomendações variam de país para país: segue as indicações do pediatra do teu bebé. Em caso de dificuldade em respirar ou inchaço da cara, liga para o 112 (número de emergência em Portugal e na União Europeia).',
    tips: ['Um alimento novo de cada vez ajuda a perceber o que o bebé gosta e tolera.', 'Recusar à primeira é normal. Volta a oferecer noutro dia, sem insistir.', 'Sem sal e sem açúcar adicionados nas primeiras refeições.', 'O bebé deve comer sentado e sempre acompanhado por um adulto.', 'Oferece alergénios novos de manhã, para poderes observar durante o dia.']
  },
  en: {
    langName: 'English', tagline: 'Starting solids diary',
    tabToday: 'Today', tabFoods: 'Foods', tabProgress: 'Progress', tabSettings: 'Settings', dotHint: 'something to do', mealLate: 'not logged yet', certKicker: 'The 100 foods challenge', certFoods: 'foods tried', certAlt: m => `Certificate for ${m} foods tried`,
    marcoTitle: m => `${m} foods tried!`, marcoLead: (n, m) => n ? `${n} has now tried ${m} different foods. Save the certificate or share it with the family.` : `That's ${m} different foods so far. Save the certificate or share it with the family.`,
    certShare: 'Share certificate', certSave: 'Save image', certOpen: m => `View the ${m} foods certificate`,
    rewardKicker: 'Your reward', rewardText: p => `${p}% off at the Petit Nuvem shop to celebrate. Use this code at checkout:`, rewardLogin: 'You have a reward waiting in the shop. Sign in with your Petit Nuvem shop account to see the code.', rewardLoginBtn: 'Sign in', rewardWaitDate: d => `The shop reward will be available on ${d}. Keep logging meals and come back through the Progress medals.`, rewardWaitCount: (n, d) => `The shop reward counts foods logged in meals, on the day or up to ${d} days later, with at most ${n} new foods a day. Keep logging and the reward will appear here.`, rewardFine: min => `Valid on orders from ${min} €, excluding kits and packs. One use per customer. Cannot be combined with other discounts.`, rewardShop: 'Use in the shop', sameYesterday: 'Same as yesterday', planDone: 'Ate what was planned', recentFoods: 'Recent',
    today: 'Today', prevDay: 'Previous day', nextDay: 'Next day',
    addFood: '+ Log a food', emptyDay: 'Nothing logged for this day yet.',
    ageMonths: n => n === 1 ? '1 month' : `${n} months`, ageLine: (name, age) => `${name} · ${age}`,
    setupHint: "Add your baby's name and date of birth in Settings to see their age here.",
    search: 'Search foods…', all: 'All', noResults: 'No foods found.',
    cat: { veg: 'Vegetables', fruit: 'Fruit', grain: 'Grains', protein: 'Proteins', dairy: 'Dairy', herb: 'Herbs & spices', other: 'Other' },
    allergenName: { egg: 'Egg', milk: 'Milk', peanut: 'Peanut', nuts: 'Tree nuts', gluten: 'Gluten', fish: 'Fish', shellfish: 'Shellfish', soy: 'Soy', sesame: 'Sesame' },
    allergenBadge: 'Allergen', triedTimes: n => n === 1 ? 'Tried once' : `Tried ${n} times`, notTried: 'Not tried yet',
    infoAllergen: a => `Common allergen (${a}).`,
    infoMin12: 'Do not offer before 12 months.',
    infoChoke: 'Choking risk: offer mashed, ground or cut into small pieces, never whole.',
    history: 'History', logThis: 'Log this food',
    howWasIt: 'How did it go?', liked: 'Liked it', neutral: 'So-so', disliked: 'Disliked it',
    suspectReaction: 'Suspected reaction (skin, vomiting, other)', note: 'Note (optional)',
    save: 'Save', cancel: 'Cancel', remove: 'Delete', close: 'Close', reactionFlag: 'Suspected reaction',
    foodsTried: 'foods tried', byCategory: 'By category', allergensTitle: 'Allergens introduced',
    introduced: 'Introduced', pending: 'Not yet', reactionsTitle: 'Suspected reactions', noReactions: 'No suspected reactions logged.',
    reactionAdvice: 'Talk to your paediatrician before offering these foods again.',
    language: 'Language', babyName: "Baby's name", birthDate: 'Date of birth',
    data: 'My data and privacy', dataNote: 'Your journal stays on this device. If you enable account backups, profiles, entries, reactions, notes and journal text are also stored in your shop account.',
    exportData: 'Export backup', importData: 'Import backup', clearData: 'Delete from this device',
    confirmClear: 'Delete all babies’ journals, photos, recordings and the notebook from this browser? Uploads will stop. The account and exported files stay unchanged. Without a backup you cannot recover these items.', importOk: 'Backup imported.', importFail: 'Invalid file.',
    disclaimer: "This app is a diary and does not replace medical advice. Guidance varies between countries: follow your baby's paediatrician. If your baby has trouble breathing or facial swelling, call your emergency number (112 in the EU, 999 in the UK, 911 in the US).",
    tips: ['One new food at a time helps you see what your baby likes and tolerates.', 'Refusing at first is normal. Offer it again another day, without pressure.', 'No added salt or sugar in first foods.', 'Your baby should eat sitting up, always with an adult present.', 'Offer new allergens in the morning so you can watch during the day.']
  },
  es: {
    langName: 'Español', tagline: 'Diario de alimentación complementaria',
    tabToday: 'Hoy', tabFoods: 'Alimentos', tabProgress: 'Progreso', tabSettings: 'Ajustes', dotHint: 'tienes algo pendiente', mealLate: 'aún sin registrar', certKicker: 'El reto de los 100 alimentos', certFoods: 'alimentos probados', certAlt: m => `Certificado de ${m} alimentos probados`,
    marcoTitle: m => `¡${m} alimentos probados!`, marcoLead: (n, m) => n ? `${n} ya ha probado ${m} alimentos diferentes. Guarda el certificado o compártelo con la familia.` : `Ya van ${m} alimentos diferentes. Guarda el certificado o compártelo con la familia.`,
    certShare: 'Compartir certificado', certSave: 'Guardar imagen', certOpen: m => `Ver el certificado de ${m} alimentos`,
    rewardKicker: 'Tu premio', rewardText: p => `${p}% de descuento en la tienda Petit Nuvem para celebrarlo. Usa este código al finalizar la compra:`, rewardLogin: 'Tienes un premio esperándote en la tienda. Inicia sesión con tu cuenta de la tienda Petit Nuvem para ver el código.', rewardLoginBtn: 'Iniciar sesión', rewardWaitDate: d => `El premio de la tienda estará disponible el ${d}. Sigue registrando las comidas y vuelve desde las medallas de Progreso.`, rewardWaitCount: (n, d) => `Para el premio de la tienda cuentan los alimentos registrados en las comidas, el mismo día o hasta ${d} días después, con un máximo de ${n} alimentos nuevos al día. Sigue registrando y el premio aparecerá aquí.`, rewardFine: min => `Válido en compras desde ${min} €, excepto kits y packs. Un uso por cliente. No se acumula con otros descuentos.`, rewardShop: 'Usar en la tienda', sameYesterday: 'Igual que ayer', planDone: 'Comió lo planeado', recentFoods: 'Recientes',
    today: 'Hoy', prevDay: 'Día anterior', nextDay: 'Día siguiente',
    addFood: '+ Registrar alimento', emptyDay: 'Aún no hay registros este día.',
    ageMonths: n => n === 1 ? '1 mes' : `${n} meses`, ageLine: (name, age) => `${name} · ${age}`,
    setupHint: 'Indica el nombre y la fecha de nacimiento en Ajustes para ver aquí la edad.',
    search: 'Buscar alimento…', all: 'Todos', noResults: 'No se encontró ningún alimento.',
    cat: { veg: 'Verduras', fruit: 'Fruta', grain: 'Cereales', protein: 'Proteínas', dairy: 'Lácteos', herb: 'Hierbas y especias', other: 'Otros' },
    allergenName: { egg: 'Huevo', milk: 'Leche', peanut: 'Cacahuete', nuts: 'Frutos secos', gluten: 'Gluten', fish: 'Pescado', shellfish: 'Marisco', soy: 'Soja', sesame: 'Sésamo' },
    allergenBadge: 'Alérgeno', triedTimes: n => n === 1 ? 'Lo probó 1 vez' : `Lo probó ${n} veces`, notTried: 'Aún no lo ha probado',
    infoAllergen: a => `Alérgeno frecuente (${a}).`,
    infoMin12: 'No ofrecer antes de los 12 meses.',
    infoChoke: 'Riesgo de atragantamiento: ofrécelo aplastado, molido o en trozos pequeños, nunca entero.',
    history: 'Historial', logThis: 'Registrar este alimento',
    howWasIt: '¿Cómo fue?', liked: 'Le gustó', neutral: 'Regular', disliked: 'No le gustó',
    suspectReaction: 'Sospecha de reacción (piel, vómitos, otro)', note: 'Nota (opcional)',
    save: 'Guardar', cancel: 'Cancelar', remove: 'Borrar', close: 'Cerrar', reactionFlag: 'Sospecha de reacción',
    foodsTried: 'alimentos probados', byCategory: 'Por categoría', allergensTitle: 'Alérgenos introducidos',
    introduced: 'Introducido', pending: 'Pendiente', reactionsTitle: 'Sospechas de reacción', noReactions: 'Ninguna sospecha registrada.',
    reactionAdvice: 'Habla con el pediatra antes de volver a ofrecer estos alimentos.',
    language: 'Idioma', babyName: 'Nombre del bebé', birthDate: 'Fecha de nacimiento',
    data: 'Mis datos y privacidad', dataNote: 'El diario se guarda en este dispositivo. Si activas la copia en tu cuenta de la tienda, también se guardan allí los perfiles, registros, reacciones, notas y textos de los diarios.',
    exportData: 'Exportar copia', importData: 'Importar copia', clearData: 'Borrar de este dispositivo',
    confirmClear: '¿Borrar los diarios de todos los bebés, las fotos, grabaciones y el cuaderno de este navegador? Se detendrán los envíos. La cuenta y los archivos exportados no cambian. Sin copia no se pueden recuperar.', importOk: 'Copia importada.', importFail: 'Archivo no válido.',
    disclaimer: 'Esta app es un diario y no sustituye el consejo médico. Las recomendaciones varían según el país: sigue las indicaciones del pediatra de tu bebé. Si tiene dificultad para respirar o hinchazón en la cara, llama al 112 (número de emergencias en España y en la Unión Europea).',
    tips: ['Un alimento nuevo cada vez ayuda a ver qué le gusta y qué tolera.', 'Rechazarlo al principio es normal. Vuelve a ofrecerlo otro día, sin insistir.', 'Sin sal ni azúcar añadidos en las primeras comidas.', 'El bebé debe comer sentado y siempre acompañado por un adulto.', 'Ofrece los alérgenos nuevos por la mañana para poder observar durante el día.']
  },
  fr: {
    langName: 'Français', tagline: 'Journal de diversification alimentaire',
    tabToday: "Aujourd'hui", tabFoods: 'Aliments', tabProgress: 'Progrès', tabSettings: 'Réglages', dotHint: 'quelque chose à faire', mealLate: 'pas encore noté', certKicker: 'Le défi des 100 aliments', certFoods: 'aliments goûtés', certAlt: m => `Certificat de ${m} aliments goûtés`,
    marcoTitle: m => `${m} aliments goûtés !`, marcoLead: (n, m) => n ? `${n} a déjà goûté ${m} aliments différents. Gardez le certificat ou partagez-le avec la famille.` : `Déjà ${m} aliments différents. Gardez le certificat ou partagez-le avec la famille.`,
    certShare: 'Partager le certificat', certSave: "Enregistrer l'image", certOpen: m => `Voir le certificat des ${m} aliments`,
    rewardKicker: 'Votre récompense', rewardText: p => `${p} % de réduction dans la boutique Petit Nuvem pour fêter ça. Utilisez ce code au paiement :`, rewardLogin: 'Une récompense vous attend dans la boutique. Connectez-vous avec votre compte de la boutique Petit Nuvem pour voir le code.', rewardLoginBtn: 'Se connecter', rewardWaitDate: d => `La récompense de la boutique sera disponible le ${d}. Continuez à noter les repas et revenez par les médailles de Progrès.`, rewardWaitCount: (n, d) => `Pour la récompense de la boutique, seuls comptent les aliments notés dans les repas, le jour même ou jusqu’à ${d} jours après, avec au plus ${n} nouveaux aliments par jour. Continuez à noter et la récompense apparaîtra ici.`, rewardFine: min => `Valable dès ${min} € d’achat, hors kits et packs. Une utilisation par client. Non cumulable avec d’autres réductions.`, rewardShop: 'Utiliser en boutique', sameYesterday: 'Comme hier', planDone: 'A mangé le prévu', recentFoods: 'Récents',
    today: "Aujourd'hui", prevDay: 'Jour précédent', nextDay: 'Jour suivant',
    addFood: '+ Noter un aliment', emptyDay: 'Rien de noté pour ce jour.',
    ageMonths: n => `${n} mois`, ageLine: (name, age) => `${name} · ${age}`,
    setupHint: "Indiquez le prénom et la date de naissance dans Réglages pour voir l'âge ici.",
    search: 'Chercher un aliment…', all: 'Tous', noResults: 'Aucun aliment trouvé.',
    cat: { veg: 'Légumes', fruit: 'Fruits', grain: 'Céréales', protein: 'Protéines', dairy: 'Laitages', herb: 'Herbes et épices', other: 'Autres' },
    allergenName: { egg: 'Œuf', milk: 'Lait', peanut: 'Arachide', nuts: 'Fruits à coque', gluten: 'Gluten', fish: 'Poisson', shellfish: 'Crustacés', soy: 'Soja', sesame: 'Sésame' },
    allergenBadge: 'Allergène', triedTimes: n => n === 1 ? 'Goûté 1 fois' : `Goûté ${n} fois`, notTried: 'Pas encore goûté',
    infoAllergen: a => `Allergène courant (${a}).`,
    infoMin12: 'Ne pas proposer avant 12 mois.',
    infoChoke: "Risque d'étouffement : proposez écrasé, moulu ou coupé en petits morceaux, jamais entier.",
    history: 'Historique', logThis: 'Noter cet aliment',
    howWasIt: "Comment ça s'est passé ?", liked: 'A aimé', neutral: 'Bof', disliked: "N'a pas aimé",
    suspectReaction: 'Réaction suspectée (peau, vomissements, autre)', note: 'Note (facultatif)',
    save: 'Enregistrer', cancel: 'Annuler', remove: 'Supprimer', close: 'Fermer', reactionFlag: 'Réaction suspectée',
    foodsTried: 'aliments goûtés', byCategory: 'Par catégorie', allergensTitle: 'Allergènes introduits',
    introduced: 'Introduit', pending: 'À introduire', reactionsTitle: 'Réactions suspectées', noReactions: 'Aucune réaction suspectée notée.',
    reactionAdvice: 'Parlez-en au pédiatre avant de proposer à nouveau ces aliments.',
    language: 'Langue', babyName: 'Prénom du bébé', birthDate: 'Date de naissance',
    data: 'Mes données et ma vie privée', dataNote: 'Le journal reste sur cet appareil. Si vous activez la copie sur votre compte boutique, les profils, les entrées, les réactions, les notes et les textes des journaux y sont aussi enregistrés.',
    exportData: 'Exporter une copie', importData: 'Importer une copie', clearData: 'Effacer de cet appareil',
    confirmClear: 'Effacer de ce navigateur les journaux de tous les bébés, les photos, les enregistrements et le carnet ? Les envois s’arrêteront. Le compte et les fichiers exportés resteront intacts. Sans copie, la perte sera définitive.', importOk: 'Copie importée.', importFail: 'Fichier invalide.',
    disclaimer: "Cette app est un journal et ne remplace pas un avis médical. Les recommandations varient selon les pays : suivez les conseils du pédiatre de votre bébé. En cas de difficulté à respirer ou de gonflement du visage, appelez le 112 (numéro d’urgence en France et dans l’Union européenne).",
    tips: ["Un seul nouvel aliment à la fois aide à voir ce que bébé aime et tolère.", "Refuser au début est normal. Proposez à nouveau un autre jour, sans insister.", 'Ni sel ni sucre ajoutés dans les premiers repas.', "Bébé doit manger assis, toujours en présence d'un adulte.", 'Proposez les nouveaux allergènes le matin pour pouvoir observer dans la journée.']
  }
};

// Boas-vindas, marcos e relatório.
Object.assign(window.DiaryI18n.pt, {
  obTitle: 'Vais começar os sólidos e não sabes por onde?',
  obLead: 'O que dar primeiro, quando entram os alergénios, como servir cada alimento. Num minuto fica feito um plano para o teu bebé.',
  obPoints: ['Um plano semana a semana, com poucos alimentos novos de cada vez.', 'Como servir cada alimento na idade do bebé.', 'Os alergénios registados, um a um.'],
  obYes: 'Sim, sou eu',
  obMaking: n => n ? `A criar o plano para ${n}…` : 'A criar o plano do teu bebé…',
  obMakingSteps: ['A ver a idade do bebé', 'A escolher os primeiros alimentos', 'A ordenar os alergénios'],
  obPlanTitle: n => n ? `O plano para ${n} está pronto.` : 'O plano do teu bebé está pronto.',
  obPlanLead: n => `Primeira semana: ${n} alimentos simples para começar.`,
  obPlanAlg: (w, a) => `Primeiro alergénio na semana ${w}: ${a}.`,
  obPlanFine: 'É uma sugestão de ordem, que podes mudar quando quiseres. Segue sempre as indicações do pediatra.',
  obPlanCta: 'Continuar',
  obAccept: 'Compreendo que esta app é um diário e não substitui o aconselhamento do pediatra.',
  obPrivacy: 'Podes usar o diário sem conta. Tu decides se guardas uma cópia na conta.',
  obStart: 'Começar',
  nextMilestone: n => `Próximo marco: ${n} alimentos`, allDone: 'Completaste os 100 alimentos.',
  reportOpen: 'Relatório para o pediatra', reportTitle: 'Relatório de introdução alimentar', reportBack: 'Voltar ao progresso', reportPrint: 'Imprimir ou guardar em PDF',
  reportDate: d => `Emitido a ${d}`, reportAge: a => `Idade: ${a}`,
  reportFood: 'Alimento', reportFirst: 'Primeira vez', reportTimes: 'Vezes', reportDateCol: 'Data', reportNoteCol: 'Nota', reportAllergen: 'Alergénio',
  reportFoods: 'Alimentos provados', reportNone: 'Ainda sem registos.'
});
Object.assign(window.DiaryI18n.en, {
  obTitle: 'Starting solids and not sure where to begin?',
  obLead: 'What to offer first, when allergens come in, how to serve each food. In one minute you get a plan for your baby.',
  obPoints: ['A week-by-week plan, with only a few new foods at a time.', "How to serve each food at your baby's age.", 'Allergens logged, one by one.'],
  obYes: "Yes, that's me",
  obMaking: n => n ? `Creating the plan for ${n}…` : "Creating your baby's plan…",
  obMakingSteps: ["Checking your baby's age", 'Choosing the first foods', 'Ordering the allergens'],
  obPlanTitle: n => n ? `The plan for ${n} is ready.` : "Your baby's plan is ready.",
  obPlanLead: n => `Week one: ${n} simple foods to start with.`,
  obPlanAlg: (w, a) => `First allergen in week ${w}: ${a}.`,
  obPlanFine: "It is a suggested order that you can change whenever you like. Always follow your paediatrician's advice.",
  obPlanCta: 'Continue',
  obAccept: "I understand this app is a diary and does not replace my paediatrician's advice.",
  obPrivacy: 'You can use the journal without an account. You choose whether to save a copy to your account.',
  obStart: 'Get started',
  nextMilestone: n => `Next milestone: ${n} foods`, allDone: 'All 100 foods completed.',
  reportOpen: 'Report for the paediatrician', reportTitle: 'Starting solids report', reportBack: 'Back to progress', reportPrint: 'Print or save as PDF',
  reportDate: d => `Issued on ${d}`, reportAge: a => `Age: ${a}`,
  reportFood: 'Food', reportFirst: 'First time', reportTimes: 'Times', reportDateCol: 'Date', reportNoteCol: 'Note', reportAllergen: 'Allergen',
  reportFoods: 'Foods tried', reportNone: 'Nothing logged yet.'
});
Object.assign(window.DiaryI18n.es, {
  obTitle: '¿Vas a empezar con los sólidos y no sabes por dónde?',
  obLead: 'Qué dar primero, cuándo entran los alérgenos, cómo servir cada alimento. En un minuto queda hecho un plan para tu bebé.',
  obPoints: ['Un plan semana a semana, con pocos alimentos nuevos cada vez.', 'Cómo servir cada alimento a la edad del bebé.', 'Los alérgenos registrados, uno a uno.'],
  obYes: 'Sí, soy yo',
  obMaking: n => n ? `Creando el plan para ${n}…` : 'Creando el plan de tu bebé…',
  obMakingSteps: ['Mirando la edad del bebé', 'Eligiendo los primeros alimentos', 'Ordenando los alérgenos'],
  obPlanTitle: n => n ? `El plan para ${n} está listo.` : 'El plan de tu bebé está listo.',
  obPlanLead: n => `Primera semana: ${n} alimentos sencillos para empezar.`,
  obPlanAlg: (w, a) => `Primer alérgeno en la semana ${w}: ${a}.`,
  obPlanFine: 'Es un orden sugerido, que puedes cambiar cuando quieras. Sigue siempre las indicaciones del pediatra.',
  obPlanCta: 'Continuar',
  obAccept: 'Entiendo que esta app es un diario y no sustituye el consejo del pediatra.',
  obPrivacy: 'Puedes usar el diario sin cuenta. Tú decides si guardas una copia en tu cuenta.',
  obStart: 'Empezar',
  nextMilestone: n => `Próximo hito: ${n} alimentos`, allDone: 'Has completado los 100 alimentos.',
  reportOpen: 'Informe para el pediatra', reportTitle: 'Informe de alimentación complementaria', reportBack: 'Volver al progreso', reportPrint: 'Imprimir o guardar en PDF',
  reportDate: d => `Emitido el ${d}`, reportAge: a => `Edad: ${a}`,
  reportFood: 'Alimento', reportFirst: 'Primera vez', reportTimes: 'Veces', reportDateCol: 'Fecha', reportNoteCol: 'Nota', reportAllergen: 'Alérgeno',
  reportFoods: 'Alimentos probados', reportNone: 'Aún no hay registros.'
});
Object.assign(window.DiaryI18n.fr, {
  obTitle: 'Vous commencez la diversification sans savoir par où ?',
  obLead: "Quoi proposer en premier, quand arrivent les allergènes, comment servir chaque aliment. En une minute, un plan est prêt pour votre bébé.",
  obPoints: ['Un plan semaine après semaine, avec peu de nouveaux aliments à la fois.', "Comment servir chaque aliment à l'âge de bébé.", 'Les allergènes notés, un par un.'],
  obYes: "Oui, c'est moi",
  obMaking: n => n ? `Création du plan pour ${n}…` : 'Création du plan de votre bébé…',
  obMakingSteps: ["On regarde l'âge de bébé", 'On choisit les premiers aliments', 'On ordonne les allergènes'],
  obPlanTitle: n => n ? `Le plan pour ${n} est prêt.` : 'Le plan de votre bébé est prêt.',
  obPlanLead: n => `Première semaine : ${n} aliments simples pour commencer.`,
  obPlanAlg: (w, a) => `Premier allergène en semaine ${w} : ${a}.`,
  obPlanFine: "C'est un ordre suggéré, que vous pouvez modifier à tout moment. Suivez toujours les conseils du pédiatre.",
  obPlanCta: 'Continuer',
  obAccept: "Je comprends que cette app est un journal et ne remplace pas l'avis du pédiatre.",
  obPrivacy: 'Vous pouvez utiliser le journal sans compte. Vous décidez si vous souhaitez en garder une copie dans votre compte.',
  obStart: 'Commencer',
  nextMilestone: n => `Prochaine étape : ${n} aliments`, allDone: 'Les 100 aliments sont complétés.',
  reportOpen: 'Compte rendu pour le pédiatre', reportTitle: 'Compte rendu de diversification', reportBack: 'Retour aux progrès', reportPrint: 'Imprimer ou enregistrer en PDF',
  reportDate: d => `Établi le ${d}`, reportAge: a => `Âge : ${a}`,
  reportFood: 'Aliment', reportFirst: 'Première fois', reportTimes: 'Fois', reportDateCol: 'Date', reportNoteCol: 'Note', reportAllergen: 'Allergène',
  reportFoods: 'Aliments goûtés', reportNone: 'Rien de noté pour le moment.'
});

// Semana, observação de alergénios, sugestão do dia e estatísticas.
Object.assign(window.DiaryI18n.pt, {
  prevWeek: 'Semana anterior', nextWeek: 'Semana seguinte',
  checkEyebrow: 'Alergénio em observação', checkTitle: f => `${f}: houve alguma reação?`, checkNone: 'Sem reação', checkYes: 'Houve reação',
  suggestTitle: 'Sugestão de hoje', logShort: 'Registar',
  statLogs: n => n === 1 ? 'registo' : 'registos', statStreak: n => n === 1 ? 'dia seguido' : 'dias seguidos', statDays: n => n === 1 ? 'dia com registo' : 'dias com registo',
  lastOffered: d => `Última vez: ${d}`,
  allergenKeep: "Confirma com o pediatra como proceder se tiveres dúvidas ou suspeitares de uma reação.",
  retryTitle: 'Para voltar a oferecer', retryNote: 'Recusar à primeira é normal: muitos bebés precisam de provar várias vezes.'
});
Object.assign(window.DiaryI18n.en, {
  prevWeek: 'Previous week', nextWeek: 'Next week',
  algPending: 'To confirm', algDiet: 'Outside the plan',
  checkEyebrow: 'Allergen under watch', checkTitle: f => `${f}: any reaction?`, checkNone: 'No reaction', checkYes: 'There was a reaction',
  suggestTitle: "Today's suggestion", logShort: 'Log',
  statLogs: n => n === 1 ? 'entry' : 'entries', statStreak: n => 'day streak', statDays: n => n === 1 ? 'day logged' : 'days logged',
  lastOffered: d => `Last time: ${d}`,
  allergenKeep: "If you are unsure or suspect a reaction, ask your child’s healthcare professional what to do.",
  retryTitle: 'Worth offering again', retryNote: 'Refusing at first is normal: many babies need several tries.'
});
Object.assign(window.DiaryI18n.es, {
  prevWeek: 'Semana anterior', nextWeek: 'Semana siguiente',
  algPending: 'Por confirmar', algDiet: 'Fuera del plan',
  checkEyebrow: 'Alérgeno en observación', checkTitle: f => `${f}: ¿hubo alguna reacción?`, checkNone: 'Sin reacción', checkYes: 'Hubo reacción',
  suggestTitle: 'Sugerencia de hoy', logShort: 'Registrar',
  statLogs: n => n === 1 ? 'registro' : 'registros', statStreak: n => n === 1 ? 'día seguido' : 'días seguidos', statDays: n => n === 1 ? 'día con registro' : 'días con registro',
  lastOffered: d => `Última vez: ${d}`,
  allergenKeep: "Si tienes dudas o sospechas una reacción, consulta con el pediatra cómo proceder.",
  retryTitle: 'Para volver a ofrecer', retryNote: 'Rechazarlo al principio es normal: muchos bebés necesitan probarlo varias veces.'
});
Object.assign(window.DiaryI18n.fr, {
  prevWeek: 'Semaine précédente', nextWeek: 'Semaine suivante',
  algPending: 'À confirmer', algDiet: 'Hors programme',
  checkEyebrow: 'Allergène à surveiller', checkTitle: f => `${f} : une réaction ?`, checkNone: 'Aucune réaction', checkYes: 'Il y a eu une réaction',
  suggestTitle: 'Suggestion du jour', logShort: 'Noter',
  statLogs: n => n === 1 ? 'note' : 'notes', statStreak: n => n === 1 ? 'jour de suite' : 'jours de suite', statDays: n => n === 1 ? 'jour noté' : 'jours notés',
  lastOffered: d => `Dernière fois : ${d}`,
  allergenKeep: "En cas de doute ou de réaction suspectée, demandez au pédiatre comment procéder.",
  retryTitle: 'À proposer de nouveau', retryNote: "Refuser au début est normal : beaucoup de bébés ont besoin de plusieurs essais."
});

// Receitas.
window.DiaryI18n.pt.familyMeal = {
  title: 'Jantar em família',
  profile: 'Bebé',
  time: 'Tempo disponível',
  adults: 'Adultos',
  swap: 'Trocar de prato',
  read: 'Ver receita',
  extra: 'São quantidades para o bebé. Fazer mais para os adultos pode levar mais tempo.',
  baby: 'Para o bebé',
  separate: 'Separa a sua parte e segue a receita para a textura e o corte.',
  forAdults: n => n === 1 ? 'Para 1 adulto' : `Para ${n} adultos`,
  soup: 'Serve a mesma sopa em tigelas e tempera só à mesa.',
  soft: 'Reserva parte dos ingredientes cozinhados antes de os triturar ou esmagar. Serve-os em pedaços nos pratos dos adultos.',
  plate: 'Divide o resto pelos pratos e ajusta os temperos só depois de separar a parte do bebé.',
  stage: 'Há receitas a partir dos 6 meses. Confirma no perfil a data de nascimento e se o bebé já começou a comer.',
  empty: 'Sem pratos disponíveis para este perfil e tempo. Podes tentar outro tempo de preparação.'
};
window.DiaryI18n.en.familyMeal = {
  title: 'Family dinner',
  profile: 'Baby',
  time: 'Time available',
  adults: 'Adults',
  swap: 'Another dish',
  read: 'View recipe',
  extra: 'These quantities are for baby. Making extra for the adults may take longer.',
  baby: 'For baby',
  separate: 'Set aside the baby’s share and follow the recipe for texture and cutting.',
  forAdults: n => n === 1 ? 'For 1 adult' : `For ${n} adults`,
  soup: 'Ladle the same soup into bowls and season only at the table.',
  soft: 'Set some of the cooked ingredients aside before blending or mashing. Serve them in pieces on the adults’ plates.',
  plate: 'Plate up the rest and adjust the seasoning only after setting the baby’s share aside.',
  stage: 'Recipes start at 6 months. Check the date of birth and whether the baby has started solids in the profile.',
  empty: 'No available dish matches this profile and time. Try allowing a little longer.'
};
window.DiaryI18n.es.familyMeal = {
  title: 'Cena en familia',
  profile: 'Bebé',
  time: 'Tiempo disponible',
  adults: 'Adultos',
  swap: 'Cambiar de plato',
  read: 'Ver receta',
  extra: 'Son cantidades para el bebé. Preparar más para los adultos puede llevar más tiempo.',
  baby: 'Para el bebé',
  separate: 'Separa su parte y sigue la receta para la textura y el corte.',
  forAdults: n => n === 1 ? 'Para 1 adulto' : `Para ${n} adultos`,
  soup: 'Sirve la misma sopa en cuencos y condimenta solo en la mesa.',
  soft: 'Reserva parte de los ingredientes cocinados antes de triturarlos o aplastarlos. Sírvelos en trozos en los platos de los adultos.',
  plate: 'Reparte el resto en los platos y ajusta el condimento solo después de separar la parte del bebé.',
  stage: 'Hay recetas a partir de los 6 meses. Comprueba en el perfil la fecha de nacimiento y si el bebé ya ha empezado a comer.',
  empty: 'No hay un plato disponible para este perfil y tiempo. Prueba con algo más de tiempo.'
};
window.DiaryI18n.fr.familyMeal = {
  title: 'Dîner en famille',
  profile: 'Bébé',
  time: 'Temps disponible',
  adults: 'Adultes',
  swap: 'Changer de plat',
  read: 'Voir la recette',
  extra: 'Quantités prévues pour bébé. En préparer plus pour les adultes peut prendre plus de temps.',
  baby: 'Pour bébé',
  separate: 'Mettez sa part de côté et suivez la recette pour la texture et la découpe.',
  forAdults: n => n === 1 ? 'Pour 1 adulte' : `Pour ${n} adultes`,
  soup: 'Servez la même soupe dans des bols et assaisonnez uniquement à table.',
  soft: 'Réservez une partie des ingrédients cuits avant de les mixer ou de les écraser. Servez-les en morceaux aux adultes.',
  plate: 'Répartissez le reste dans les assiettes et ajustez l’assaisonnement après avoir mis de côté la part de bébé.',
  stage: 'Recettes à partir de 6 mois. Vérifiez la date de naissance et le début de la diversification dans le profil.',
  empty: 'Aucun plat disponible ne correspond à ce profil et à ce temps. Essayez de prévoir un peu plus de temps.'
};

Object.assign(window.DiaryI18n.pt, {
  tabRecipes: 'Receitas', recipeOfDay: 'Receita do dia', recipesAll: 'Todas', stage: n => `${n}+ meses`, searchRecipes: 'Receita ou ingrediente',
  ingredients: 'Ingredientes', howTo: 'Como fazer', recipeFoods: 'Alimentos desta receita', recipeFoodsHint: 'Toca num alimento para o registares no dia de hoje.',
  recipesWith: 'Receitas com este alimento', recipesEmpty: 'Nenhuma receita encontrada.',
  recipeNote: 'Adapta a textura à fase do bebé e segue as orientações do pediatra sobre a introdução de novos alimentos.',
  bookTitle: 'Mais receitas no livro «A Primeira Colher»', bookText: 'Livro digital com receitas dos 6 aos 12 meses, organizadas por fase.', bookCta: 'Ver o livro'
});
Object.assign(window.DiaryI18n.en, {
  tabRecipes: 'Recipes', recipeOfDay: 'Recipe of the day', recipesAll: 'All', stage: n => `${n}+ months`, searchRecipes: 'Recipe or ingredient',
  ingredients: 'Ingredients', howTo: 'Method', recipeFoods: 'Foods in this recipe', recipeFoodsHint: 'Tap a food to log it for today.',
  recipesWith: 'Recipes with this food', recipesEmpty: 'No recipes found.',
  recipeNote: "Adapt the texture to your baby's stage and follow your paediatrician's guidance on new foods.",
  bookTitle: 'More recipes in the book “The First Spoon”', bookText: 'A digital book with recipes from 6 to 12 months, organised by stage.', bookCta: 'See the book'
});
Object.assign(window.DiaryI18n.es, {
  tabRecipes: 'Recetas', recipeOfDay: 'Receta del día', recipesAll: 'Todas', stage: n => `${n}+ meses`, searchRecipes: 'Receta o ingrediente',
  ingredients: 'Ingredientes', howTo: 'Preparación', recipeFoods: 'Alimentos de esta receta', recipeFoodsHint: 'Toca un alimento para registrarlo hoy.',
  recipesWith: 'Recetas con este alimento', recipesEmpty: 'No se encontró ninguna receta.',
  recipeNote: 'Adapta la textura a la etapa del bebé y sigue las indicaciones del pediatra sobre los alimentos nuevos.',
  bookTitle: 'Más recetas en el libro', bookText: 'Libro digital con recetas de los 6 a los 12 meses, organizadas por etapa.', bookCta: 'Ver el libro'
});
Object.assign(window.DiaryI18n.fr, {
  tabRecipes: 'Recettes', recipeOfDay: 'Recette du jour', recipesAll: 'Toutes', stage: n => `${n}+ mois`, searchRecipes: 'Recette ou ingrédient',
  ingredients: 'Ingrédients', howTo: 'Préparation', recipeFoods: 'Aliments de cette recette', recipeFoodsHint: "Touchez un aliment pour le noter aujourd'hui.",
  recipesWith: 'Recettes avec cet aliment', recipesEmpty: 'Aucune recette trouvée.',
  recipeNote: "Adaptez la texture à l'étape de bébé et suivez les conseils du pédiatre sur les nouveaux aliments.",
  bookTitle: 'Plus de recettes dans le livre', bookText: 'Livre numérique avec des recettes de 6 à 12 mois, classées par étape.', bookCta: 'Voir le livre'
});

// Calorias das receitas.
Object.assign(window.DiaryI18n.pt, {
  kcal: { portion: n => `≈ ${n} kcal por porção`, unit: n => `≈ ${n} kcal por unidade`, family: n => `≈ ${n} kcal por porção de adulto` },
  kcalNote: 'Calorias estimadas a partir dos ingredientes. Servem de referência, não de meta: o apetite do bebé varia de dia para dia.'
});
Object.assign(window.DiaryI18n.en, {
  kcal: { portion: n => `≈ ${n} kcal per serving`, unit: n => `≈ ${n} kcal each`, family: n => `≈ ${n} kcal per adult serving` },
  kcalNote: "Calories are estimated from the ingredients. They are a reference, not a target: a baby's appetite varies from day to day."
});
Object.assign(window.DiaryI18n.es, {
  kcal: { portion: n => `≈ ${n} kcal por ración`, unit: n => `≈ ${n} kcal por unidad`, family: n => `≈ ${n} kcal por ración de adulto` },
  kcalNote: 'Calorías estimadas a partir de los ingredientes. Sirven de referencia, no de objetivo: el apetito del bebé varía de un día a otro.'
});
Object.assign(window.DiaryI18n.fr, {
  kcal: { portion: n => `≈ ${n} kcal par portion`, unit: n => `≈ ${n} kcal pièce`, family: n => `≈ ${n} kcal par portion adulte` },
  kcalNote: "Calories estimées à partir des ingrédients. Elles servent de repère, pas d'objectif : l'appétit de bébé varie d'un jour à l'autre."
});

// Vários bebés, plano da semana e lista de compras.
Object.assign(window.DiaryI18n.pt, {
  babies: 'Bebés', babyDefault: 'Bebé', addBaby: '+ Adicionar bebé', removeBaby: 'Remover este bebé',
  confirmRemoveBaby: n => `Remover ${n} e todos os seus registos? Não é possível desfazer.`,
  segPlan: 'Plano da semana', segShop: 'Lista de compras', planAdd: '+ Adicionar receita', planSuggest: 'Sugerir a semana', planClear: 'Limpar a semana',
  planEmpty: 'Sem receitas neste dia.', planDay: 'Plano do dia', addToPlan: 'Adicionar ao plano', chooseDay: 'Escolhe o dia', removeFromPlan: 'Remover do plano',
  planAdded: 'Adicionada ao plano.', shopEmpty: 'Adiciona receitas ao plano desta semana para veres aqui a lista de compras.',
  shopNote: 'Ingredientes das receitas do plano desta semana. Marca o que já tens.'
});
Object.assign(window.DiaryI18n.en, {
  babies: 'Babies', babyDefault: 'Baby', addBaby: '+ Add a baby', removeBaby: 'Remove this baby',
  confirmRemoveBaby: n => `Remove ${n} and all their records? This cannot be undone.`,
  segPlan: 'Weekly plan', segShop: 'Shopping list', planAdd: '+ Add a recipe', planSuggest: 'Suggest a week', planClear: 'Clear the week',
  planEmpty: 'No recipes for this day.', planDay: 'Plan for the day', addToPlan: 'Add to plan', chooseDay: 'Choose the day', removeFromPlan: 'Remove from plan',
  planAdded: 'Added to the plan.', shopEmpty: "Add recipes to this week's plan to see the shopping list here.",
  shopNote: "Ingredients for the recipes in this week's plan. Tick what you already have."
});
Object.assign(window.DiaryI18n.es, {
  babies: 'Bebés', babyDefault: 'Bebé', addBaby: '+ Añadir bebé', removeBaby: 'Quitar este bebé',
  confirmRemoveBaby: n => `¿Quitar a ${n} y todos sus registros? No se puede deshacer.`,
  segPlan: 'Plan semanal', segShop: 'Lista de la compra', planAdd: '+ Añadir receta', planSuggest: 'Sugerir la semana', planClear: 'Vaciar la semana',
  planEmpty: 'Sin recetas este día.', planDay: 'Plan del día', addToPlan: 'Añadir al plan', chooseDay: 'Elige el día', removeFromPlan: 'Quitar del plan',
  planAdded: 'Añadida al plan.', shopEmpty: 'Añade recetas al plan de esta semana para ver aquí la lista de la compra.',
  shopNote: 'Ingredientes de las recetas del plan de esta semana. Marca lo que ya tienes.'
});
Object.assign(window.DiaryI18n.fr, {
  babies: 'Bébés', babyDefault: 'Bébé', addBaby: '+ Ajouter un bébé', removeBaby: 'Retirer ce bébé',
  confirmRemoveBaby: n => `Retirer ${n} et toutes ses notes ? Cette action est définitive.`,
  segPlan: 'Menu de la semaine', segShop: 'Liste de courses', planAdd: '+ Ajouter une recette', planSuggest: 'Proposer une semaine', planClear: 'Vider la semaine',
  planEmpty: 'Aucune recette ce jour-là.', planDay: 'Menu du jour', addToPlan: 'Ajouter au menu', chooseDay: 'Choisissez le jour', removeFromPlan: 'Retirer du menu',
  planAdded: 'Ajoutée au menu.', shopEmpty: 'Ajoutez des recettes au menu de cette semaine pour voir ici la liste de courses.',
  shopNote: 'Ingrédients des recettes du menu de cette semaine. Cochez ce que vous avez déjà.'
});

// Subscrição.
Object.assign(window.DiaryI18n.pt, {
  premium: 'Premium', subTitle: 'Petit Nuvem Premium', subLead: 'Tudo o que precisas para acompanhar a alimentação do teu bebé.',
  planYearly: 'Anual', planMonthly: 'Mensal', perYear: p => `${p} por ano`, perMonth: p => `${p} por mês`, subSave: n => `Poupa ${n}%`,
  trialNote: n => `Começa com ${n} dias grátis. Cancela quando quiseres.`, subStart: 'Começar o teste grátis',
  subSoon: 'Os pagamentos ainda não estão ativos.', subTest: 'Durante o lançamento, está tudo desbloqueado para toda a gente.', subActive: 'Subscrição ativa.', subFree: 'Estás no plano gratuito.',
  subSee: 'Ver planos', subscription: 'Subscrição'
});
Object.assign(window.DiaryI18n.en, {
  premium: 'Premium', subTitle: 'Petit Nuvem Premium', subLead: "Everything you need to follow your baby's first foods.",
  planYearly: 'Yearly', planMonthly: 'Monthly', perYear: p => `${p} per year`, perMonth: p => `${p} per month`, subSave: n => `Save ${n}%`,
  trialNote: n => `Start with ${n} days free. Cancel any time.`, subStart: 'Start the free trial',
  subSoon: 'Payments are not active yet.', subTest: 'During the launch, everything is unlocked for everyone.', subActive: 'Subscription active.', subFree: 'You are on the free plan.',
  subSee: 'See plans', subscription: 'Subscription'
});
Object.assign(window.DiaryI18n.es, {
  premium: 'Premium', subTitle: 'Petit Nuvem Premium', subLead: 'Todo lo que necesitas para seguir la alimentación de tu bebé.',
  planYearly: 'Anual', planMonthly: 'Mensual', perYear: p => `${p} al año`, perMonth: p => `${p} al mes`, subSave: n => `Ahorra un ${n} %`,
  trialNote: n => `Empieza con ${n} días gratis. Cancela cuando quieras.`, subStart: 'Empezar la prueba gratis',
  subSoon: 'Los pagos aún no están activos.', subTest: 'Durante el lanzamiento, todo está desbloqueado para todos.', subActive: 'Suscripción activa.', subFree: 'Estás en el plan gratuito.',
  subSee: 'Ver planes', subscription: 'Suscripción'
});
Object.assign(window.DiaryI18n.fr, {
  premium: 'Premium', subTitle: 'Petit Nuvem Premium', subLead: "Tout ce qu'il faut pour suivre l'alimentation de votre bébé.",
  planYearly: 'Annuel', planMonthly: 'Mensuel', perYear: p => `${p} par an`, perMonth: p => `${p} par mois`, subSave: n => `Économisez ${n} %`,
  trialNote: n => `Commencez par ${n} jours gratuits. Résiliez quand vous voulez.`, subStart: "Commencer l'essai gratuit",
  subSoon: 'Les paiements ne sont pas encore actifs.', subTest: 'Pendant le lancement, tout est débloqué pour tout le monde.', subActive: 'Abonnement actif.', subFree: 'Vous utilisez la formule gratuite.',
  subSee: 'Voir les formules', subscription: 'Abonnement'
});

// Ficha do alimento: como servir por idade.
Object.assign(window.DiaryI18n.pt, {
  serveTitle: 'Como servir', serveNow: 'Agora', badgeAllergen: a => `Alergénio: ${a}`, badgeChoke: 'Risco de engasgamento', badgeMin12: 'Só depois dos 12 meses',
  serveNote: 'Orientações gerais. Cada bebé tem o seu ritmo: adapta e confirma com o pediatra. O bebé come sempre sentado e vigiado.'
});
Object.assign(window.DiaryI18n.en, {
  serveTitle: 'How to serve', serveNow: 'Now', badgeAllergen: a => `Allergen: ${a}`, badgeChoke: 'Choking risk', badgeMin12: 'Only after 12 months',
  serveNote: 'General guidance. Every baby is different: adapt it and check with your paediatrician. Your baby should always eat sitting up and supervised.'
});
Object.assign(window.DiaryI18n.es, {
  serveTitle: 'Cómo servir', serveNow: 'Ahora', badgeAllergen: a => `Alérgeno: ${a}`, badgeChoke: 'Riesgo de atragantamiento', badgeMin12: 'Solo después de los 12 meses',
  serveNote: 'Orientaciones generales. Cada bebé tiene su ritmo: adáptalas y confírmalas con el pediatra. El bebé come siempre sentado y vigilado.'
});
Object.assign(window.DiaryI18n.fr, {
  serveTitle: 'Comment servir', serveNow: 'Maintenant', badgeAllergen: a => `Allergène : ${a}`, badgeChoke: "Risque d'étouffement", badgeMin12: 'Seulement après 12 mois',
  serveNote: 'Repères généraux. Chaque bébé avance à son rythme : adaptez et vérifiez avec le pédiatre. Bébé mange toujours assis et sous surveillance.'
});

// Calendário do mês e resumo do dia.
Object.assign(window.DiaryI18n.pt, {
  prevMonth: 'Mês anterior', nextMonth: 'Mês seguinte', daySummary: 'Resumo do dia', calDay: (d, n) => n ? `${d}, ${n} registos` : d,
  sumFoods: n => n === 1 ? '1 alimento' : `${n} alimentos`, sumNew: n => n === 1 ? '1 novo' : `${n} novos`,
  sumReactions: n => n === 1 ? '1 suspeita de reação' : `${n} suspeitas de reação`, sumPlanned: n => n === 1 ? '1 receita no plano' : `${n} receitas no plano`
});
Object.assign(window.DiaryI18n.en, {
  prevMonth: 'Previous month', nextMonth: 'Next month', daySummary: 'Day summary', calDay: (d, n) => n ? `${d}, ${n} entries` : d,
  sumFoods: n => n === 1 ? '1 food' : `${n} foods`, sumNew: n => `${n} new`,
  sumReactions: n => n === 1 ? '1 suspected reaction' : `${n} suspected reactions`, sumPlanned: n => n === 1 ? '1 planned recipe' : `${n} planned recipes`
});
Object.assign(window.DiaryI18n.es, {
  prevMonth: 'Mes anterior', nextMonth: 'Mes siguiente', daySummary: 'Resumen del día', calDay: (d, n) => n ? `${d}, ${n} registros` : d,
  sumFoods: n => n === 1 ? '1 alimento' : `${n} alimentos`, sumNew: n => n === 1 ? '1 nuevo' : `${n} nuevos`,
  sumReactions: n => n === 1 ? '1 sospecha de reacción' : `${n} sospechas de reacción`, sumPlanned: n => n === 1 ? '1 receta en el plan' : `${n} recetas en el plan`
});
Object.assign(window.DiaryI18n.fr, {
  prevMonth: 'Mois précédent', nextMonth: 'Mois suivant', daySummary: 'Résumé du jour', calDay: (d, n) => n ? `${d}, ${n} notes` : d,
  sumFoods: n => n === 1 ? '1 aliment' : `${n} aliments`, sumNew: n => n === 1 ? '1 nouveau' : `${n} nouveaux`,
  sumReactions: n => n === 1 ? '1 réaction suspectée' : `${n} réactions suspectées`, sumPlanned: n => n === 1 ? '1 recette au menu' : `${n} recettes au menu`
});

// Calendário com pontos por tipo, filtros, botão de adicionar e notas do dia.
Object.assign(window.DiaryI18n.pt, {
  legendFoods: 'Alimentos', legendPlan: 'Receitas', legendNotes: 'Notas', legendReactions: 'Reações', filterNew: 'Novos',
  add: 'Adicionar', addWhat: 'O que queres registar?', optFood: 'Alimento', optFoodHint: 'O que o bebé provou',
  optRecipe: 'Receita', optRecipeHint: 'Juntar ao plano deste dia', optNote: 'Nota', optNoteHint: 'Sono, apetite, humor, o que quiseres lembrar',
  noteTitle: 'Nota do dia', notePlaceholder: 'Escreve aqui…', editNote: 'Editar nota'
});
Object.assign(window.DiaryI18n.en, {
  legendFoods: 'Foods', legendPlan: 'Recipes', legendNotes: 'Notes', legendReactions: 'Reactions', filterNew: 'New',
  add: 'Add', addWhat: 'What would you like to log?', optFood: 'Food', optFoodHint: 'Something your baby tried',
  optRecipe: 'Recipe', optRecipeHint: "Add to this day's plan", optNote: 'Note', optNoteHint: 'Sleep, appetite, mood, anything worth remembering',
  noteTitle: 'Note for the day', notePlaceholder: 'Write here…', editNote: 'Edit note'
});
Object.assign(window.DiaryI18n.es, {
  legendFoods: 'Alimentos', legendPlan: 'Recetas', legendNotes: 'Notas', legendReactions: 'Reacciones', filterNew: 'Nuevos',
  add: 'Añadir', addWhat: '¿Qué quieres registrar?', optFood: 'Alimento', optFoodHint: 'Lo que probó el bebé',
  optRecipe: 'Receta', optRecipeHint: 'Añadir al plan de este día', optNote: 'Nota', optNoteHint: 'Sueño, apetito, humor, lo que quieras recordar',
  noteTitle: 'Nota del día', notePlaceholder: 'Escribe aquí…', editNote: 'Editar nota'
});
Object.assign(window.DiaryI18n.fr, {
  legendFoods: 'Aliments', legendPlan: 'Recettes', legendNotes: 'Notes', legendReactions: 'Réactions', filterNew: 'Nouveaux',
  add: 'Ajouter', addWhat: 'Que voulez-vous noter ?', optFood: 'Aliment', optFoodHint: 'Ce que bébé a goûté',
  optRecipe: 'Recette', optRecipeHint: 'Ajouter au menu de ce jour', optNote: 'Note', optNoteHint: "Sommeil, appétit, humeur, ce que vous voulez retenir",
  noteTitle: 'Note du jour', notePlaceholder: 'Écrivez ici…', editNote: 'Modifier la note'
});

// Ficha completa, programa de alergénios, próximos alimentos, guias, páginas legais e sobre o conteúdo.
// A REVER POR PROFISSIONAL DE SAÚDE: os textos de alergénios (alg*) abaixo.
Object.assign(window.DiaryI18n.pt, {
  fromAge: n => `A partir dos ${n} meses`, chokeLevel: { low: 'Engasgamento: risco baixo', medium: 'Engasgamento: risco médio', high: 'Engasgamento: risco alto' },
  nutriTitle: 'Destaques nutricionais', tipTitle: 'Dica',
  nextFoods: 'Próximos alimentos a provar', nextFoodsHint: 'Ainda não provados e adequados à idade.',
  algTitle: 'Programa de alergénios', algOpen: 'Abrir o programa de alergénios',
  algIntro: "Este diário acompanha nove grupos de alergénios. Os registos não provam que o bebé tolera um alimento.",
  algBefore: 'Antes de começares, fala com o pediatra se o bebé tem eczema grave, uma alergia alimentar já conhecida ou se já houve alguma suspeita de reação.',
  algPending: 'Por confirmar', algDiet: 'Fora do plano',
  algState: { todo: "Sem registos", logged: "Com registos", reaction: 'Suspeita de reação' },
  algCount: n => "Refeições registadas sem reação" + ' · ' + n,
  algStep: { reaction: 'Não voltes a oferecer antes de falares com o pediatra.' },
  safety: {
    references: "Fontes e contexto",
    intro: "Referências gerais. A escolha de ingredientes, as porções, as imagens e as etapas da app não foram validadas por estas entidades.",
    external: "As ligações abrem páginas externas. É necessária internet.",
    preview: "Podes consultar o catálogo. As idades são indicativas. Confirma com o pediatra quando começar.",
    future: "Para consulta. Esta etapa é posterior à idade registada.",
    tuna: "Em Portugal, recomenda-se evitar o atum fresco em crianças até aos 10 anos devido ao mercúrio. O atum em conserva está noutra categoria. A app não indica uma idade nem uma forma de servir atum. Confirma o produto com o pediatra.",
    restriction: "Atenção aos ingredientes e alternativas. Há restrições ou suspeitas de reação a considerar",
    hold: "A preparação está em pausa. Não foi escolhida nenhuma alternativa. Podes rever o perfil ou registar alimentos em separado.",
    unsafe: "Não há uma preparação compatível confirmada. Podes registar separadamente o que o bebé já comeu.",
    flour: "O tipo de farinha não está indicado. Pode conter glúten. Confirma a composição no rótulo.",
    pastaEgg: "A massa pode conter ovo. Confirma os ingredientes e os avisos no rótulo antes de a usar.",
    usual: "A composição do leite habitual varia. Confirma os ingredientes no rótulo.",
    shopCheck: "Há receitas do plano que precisam de revisão. Os ingredientes dessas receitas não aparecem na lista.",
    plan: "Exemplo de organização do diário. Não há um número obrigatório de alimentos a provar por semana.",
    noStage: "Sem indicação de idade",
    safety: "As fontes são de informação geral. Não avaliam o teu bebé.",
    browse: "Explorar os alimentos",
    traces: "Confirma os ingredientes e possíveis vestígios nos rótulos. A lista de alergénios pode estar incompleta.",
    localRef: "Podes selecionar o endereço para o consultar no navegador. A app de ensaio não abre páginas externas.",
  },
  algFoods: 'Alimentos com este alergénio', algEmergency: 'Em caso de dificuldade em respirar ou inchaço da cara, liga para o 112 (número de emergência em Portugal e na União Europeia).',
  guidesTitle: 'Guias', guidesHint: 'O essencial para começar com segurança.', guideSources: s => `Base: orientações gerais de ${s}.`, firstAidLink: 'Formação em primeiros socorros pediátricos',
  aboutTitle: 'Sobre o conteúdo', aboutText: 'Os textos desta app são informação geral sobre introdução alimentar.',
  aboutReviewed: (who, when) => `Revisto por ${who}${when ? ' em ' + when : ''}.`, aboutNotReviewed: 'Ainda não foi revisto por um profissional de saúde.',
  aboutSources: s => `Fontes de referência: ${s}.`,
  credits: {"title": "Créditos técnicos", "intro": "A Petit Nuvem usa componentes de código aberto e tipos de letra de vários autores. Aqui podes consultar as licenças originais, mesmo sem Internet.", "mobile": "Software da app móvel", "android": "Componentes Android", "fonts": "Tipos de letra", "collapse": "Recolher"},
    legalTitle: 'Informação legal', legalPrivacy: 'Política de privacidade', legalTerms: 'Termos de utilização', legalMedical: 'Aviso médico',
  legalDraft: 'Rascunho, ainda sem revisão jurídica.', legalNoContact: '(contacto a indicar)'
});
Object.assign(window.DiaryI18n.en, {
  fromAge: n => `From ${n} months`, chokeLevel: { low: 'Choking: low risk', medium: 'Choking: medium risk', high: 'Choking: high risk' },
  nutriTitle: 'Nutrition highlights', tipTitle: 'Tip',
  nextFoods: 'Next foods to try', nextFoodsHint: "Not tried yet and right for your baby's age.",
  algTitle: 'Allergen programme', algOpen: 'Open the allergen programme',
  algIntro: "The diary tracks nine allergen groups. Entries do not prove that your baby tolerates a food.",
  algBefore: 'Before you start, talk to your paediatrician if your baby has severe eczema, a known food allergy, or has already had a suspected reaction.',
  algState: { todo: "No entries", logged: "Logged", reaction: 'Suspected reaction' },
  algCount: n => "Meals logged without a reaction" + ' · ' + n,
  algStep: { reaction: 'Do not offer it again before talking to your paediatrician.' },
  safety: {
    references: "Sources and context",
    intro: "General guidance. These organisations have not reviewed the app’s ingredients, portions, images or stages.",
    external: "Links open external pages. Internet access is required.",
    preview: "You can browse the catalogue. Ages are a guide. Ask your baby’s healthcare professional when to start.",
    future: "For reference. This stage is beyond the age recorded.",
    tuna: "Portugal recommends avoiding fresh tuna for children up to age 10 because of mercury. Canned tuna is in a different category. The app does not suggest an age or a way to serve tuna. Ask your child’s healthcare professional about the specific product.",
    restriction: "Check the ingredients and alternatives for these restrictions or suspected reactions",
    hold: "Preparation is paused. No alternative was selected. You can check the profile or log foods separately.",
    unsafe: "No suitable preparation has been confirmed. You can log what your baby has already eaten separately.",
    flour: "The type of flour is unspecified. It may contain gluten. Check the label for ingredients.",
    pastaEgg: "Pasta may contain egg. Check the ingredients and warnings on the label before using it.",
    usual: "The ingredients in your baby’s usual milk can vary. Check the label.",
    shopCheck: "Some planned recipes need review. Their ingredients are left off this list.",
    plan: "An example of how to organise the diary. There is no weekly target for trying foods.",
    noStage: "No age specified",
    safety: "These sources provide general information. They do not assess your baby.",
    browse: "Explore foods",
    traces: "Check labels for ingredients and possible traces. The allergen list may be incomplete.",
    localRef: "Select the address to look it up in your browser. The test app does not open external pages.",
  },
  algFoods: 'Foods with this allergen', algEmergency: 'If your baby has trouble breathing or facial swelling, call your emergency number (112 in the EU, 999 in the UK, 911 in the US).',
  guidesTitle: 'Guides', guidesHint: 'The essentials for a safe start.', guideSources: s => `Based on general guidance from ${s}.`, firstAidLink: 'Paediatric first-aid training',
  aboutTitle: 'About the content', aboutText: 'The texts in this app are general information about starting solids.',
  aboutReviewed: (who, when) => `Reviewed by ${who}${when ? ' on ' + when : ''}.`, aboutNotReviewed: 'Not yet reviewed by a health professional.',
  aboutSources: s => `Reference sources: ${s}.`,
  credits: {"title": "Technical credits", "intro": "Petit Nuvem uses open-source components and fonts from several authors. You can read the original licences here, even offline.", "mobile": "Mobile app software", "android": "Android components", "fonts": "Fonts", "collapse": "Collapse"},
    legalTitle: 'Legal information', legalPrivacy: 'Privacy policy', legalTerms: 'Terms of use', legalMedical: 'Medical notice',
  legalDraft: 'Draft, not yet reviewed by a lawyer.', legalNoContact: '(contact to be added)'
});
Object.assign(window.DiaryI18n.es, {
  fromAge: n => `A partir de los ${n} meses`, chokeLevel: { low: 'Atragantamiento: riesgo bajo', medium: 'Atragantamiento: riesgo medio', high: 'Atragantamiento: riesgo alto' },
  nutriTitle: 'Aspectos nutricionales', tipTitle: 'Consejo',
  nextFoods: 'Próximos alimentos para probar', nextFoodsHint: 'Aún sin probar y adecuados a su edad.',
  algTitle: 'Programa de alérgenos', algOpen: 'Abrir el programa de alérgenos',
  algIntro: "Este diario recoge nueve grupos de alérgenos. Los registros no demuestran que el bebé tolere un alimento.",
  algBefore: 'Antes de empezar, habla con el pediatra si el bebé tiene eccema grave, una alergia alimentaria ya conocida o si ya hubo alguna sospecha de reacción.',
  algState: { todo: "Sin registros", logged: "Con registros", reaction: 'Sospecha de reacción' },
  algCount: n => "Comidas registradas sin reacción" + ' · ' + n,
  algStep: { reaction: 'No vuelvas a ofrecerlo antes de hablar con el pediatra.' },
  safety: {
    references: "Fuentes y contexto",
    intro: "Referencias generales. Estas entidades no han validado los ingredientes, las cantidades, las imágenes ni las etapas de la aplicación.",
    external: "Los enlaces abren páginas externas. Se necesita internet.",
    preview: "Puedes consultar el catálogo. Las edades son orientativas. Consulta con el pediatra cuándo empezar.",
    future: "Solo para consultar. Esta etapa es posterior a la edad registrada.",
    tuna: "En Portugal se recomienda evitar el atún fresco en niños de hasta 10 años por el mercurio. El atún en conserva pertenece a otra categoría. La aplicación no indica una edad ni una forma de servir atún. Consulta el producto con el pediatra.",
    restriction: "Revisa los ingredientes y las alternativas. Hay restricciones o posibles reacciones que debes tener en cuenta",
    hold: "La preparación está en pausa. No se ha elegido ninguna alternativa. Puedes revisar el perfil o registrar alimentos por separado.",
    unsafe: "No hay una preparación compatible confirmada. Puedes registrar por separado lo que el bebé ya ha comido.",
    flour: "No se indica el tipo de harina. Puede contener gluten. Comprueba los ingredientes en la etiqueta.",
    pastaEgg: "La pasta puede contener huevo. Comprueba los ingredientes y las advertencias de la etiqueta antes de usarla.",
    usual: "La composición de la leche habitual varía. Comprueba los ingredientes en la etiqueta.",
    shopCheck: "Hay recetas del plan que requieren revisión. Sus ingredientes no aparecen en la lista.",
    plan: "Ejemplo para organizar el diario. No hay un número obligatorio de alimentos que probar cada semana.",
    noStage: "Sin indicación de edad",
    safety: "Las fuentes ofrecen información general. No evalúan a tu bebé.",
    browse: "Explorar los alimentos",
    traces: "Revisa los ingredientes y las posibles trazas en las etiquetas. La lista de alérgenos puede estar incompleta.",
    localRef: "Puedes seleccionar la dirección para consultarla en el navegador. La aplicación de prueba no abre páginas externas.",
  },
  algFoods: 'Alimentos con este alérgeno', algEmergency: 'Si tiene dificultad para respirar o hinchazón en la cara, llama al 112 (número de emergencias en España y en la Unión Europea).',
  guidesTitle: 'Guías', guidesHint: 'Lo esencial para empezar con seguridad.', guideSources: s => `Base: orientaciones generales de ${s}.`, firstAidLink: 'Formación en primeros auxilios pediátricos',
  aboutTitle: 'Sobre el contenido', aboutText: 'Los textos de esta app son información general sobre alimentación complementaria.',
  aboutReviewed: (who, when) => `Revisado por ${who}${when ? ' el ' + when : ''}.`, aboutNotReviewed: 'Aún no ha sido revisado por un profesional sanitario.',
  aboutSources: s => `Fuentes de referencia: ${s}.`,
  credits: {"title": "Créditos técnicos", "intro": "Petit Nuvem utiliza componentes de código abierto y fuentes de varios autores. Aquí puedes consultar las licencias originales, incluso sin conexión.", "mobile": "Software de la aplicación móvil", "android": "Componentes de Android", "fonts": "Fuentes tipográficas", "collapse": "Contraer"},
    legalTitle: 'Información legal', legalPrivacy: 'Política de privacidad', legalTerms: 'Términos de uso', legalMedical: 'Aviso médico',
  legalDraft: 'Borrador, aún sin revisión jurídica.', legalNoContact: '(contacto por indicar)'
});
Object.assign(window.DiaryI18n.fr, {
  fromAge: n => `À partir de ${n} mois`, chokeLevel: { low: "Étouffement : risque faible", medium: "Étouffement : risque moyen", high: "Étouffement : risque élevé" },
  nutriTitle: 'Atouts nutritionnels', tipTitle: 'Astuce',
  nextFoods: 'Prochains aliments à goûter', nextFoodsHint: "Pas encore goûtés et adaptés à l'âge de bébé.",
  algTitle: 'Programme allergènes', algOpen: 'Ouvrir le programme allergènes',
  algIntro: "Le journal suit neuf groupes d’allergènes. Les entrées ne prouvent pas que bébé tolère un aliment.",
  algBefore: "Avant de commencer, parlez au pédiatre si bébé a un eczéma sévère, une allergie alimentaire déjà connue ou s'il y a déjà eu une réaction suspectée.",
  algState: { todo: "Aucune entrée", logged: "Avec entrées", reaction: 'Réaction suspectée' },
  algCount: n => "Repas notés sans réaction" + ' · ' + n,
  algStep: { reaction: "Ne le proposez plus avant d'en avoir parlé au pédiatre." },
  safety: {
    references: "Sources et contexte",
    intro: "Repères généraux. Ces organismes n’ont pas validé les ingrédients, les portions, les images ou les étapes de l’application.",
    external: "Les liens ouvrent des pages externes. Une connexion internet est nécessaire.",
    preview: "Vous pouvez consulter le catalogue. Les âges sont indicatifs. Demandez au pédiatre quand commencer.",
    future: "Pour information. Cette étape correspond à un âge supérieur à celui qui a été enregistré.",
    tuna: "Au Portugal, il est recommandé d’éviter le thon frais chez les enfants jusqu’à 10 ans en raison du mercure. Le thon en conserve relève d’une autre catégorie. L’application ne propose ni âge ni mode de préparation pour le thon. Vérifiez le produit avec le pédiatre.",
    restriction: "Vérifiez les ingrédients et les variantes en tenant compte des restrictions ou réactions suspectées",
    hold: "La préparation est en pause. Aucune variante n’a été choisie. Vous pouvez vérifier le profil ou noter les aliments séparément.",
    unsafe: "Aucune préparation compatible n’est confirmée. Vous pouvez noter séparément ce que bébé a déjà mangé.",
    flour: "Le type de farine n’est pas précisé. Elle peut contenir du gluten. Vérifiez les ingrédients sur l’étiquette.",
    pastaEgg: "Les pâtes peuvent contenir de l’œuf. Vérifiez les ingrédients et les avertissements sur l’étiquette avant de les utiliser.",
    usual: "La composition du lait habituel varie. Vérifiez les ingrédients sur l’étiquette.",
    shopCheck: "Certaines recettes du menu doivent être vérifiées. Leurs ingrédients ne figurent pas dans cette liste.",
    plan: "Exemple pour organiser le journal. Il n’y a pas d’objectif hebdomadaire d’aliments à goûter.",
    noStage: "Aucun âge indiqué",
    safety: "Ces sources donnent des repères généraux. Elles n’évaluent pas votre bébé.",
    browse: "Découvrir les aliments",
    traces: "Vérifiez les ingrédients et les traces éventuelles sur les étiquettes. La liste des allergènes peut être incomplète.",
    localRef: "Sélectionnez l’adresse pour la consulter dans votre navigateur. L’application de test n’ouvre pas de pages externes.",
  },
  algFoods: 'Aliments contenant cet allergène', algEmergency: 'En cas de difficulté à respirer ou de gonflement du visage, appelez le 112 (numéro d’urgence en France et dans l’Union européenne).',
  guidesTitle: 'Guides', guidesHint: "L'essentiel pour commencer en sécurité.", guideSources: s => `Base : repères généraux de ${s}.`, firstAidLink: 'Formation aux premiers secours pédiatriques',
  aboutTitle: 'À propos du contenu', aboutText: "Les textes de cette app sont des informations générales sur la diversification alimentaire.",
  aboutReviewed: (who, when) => `Relu par ${who}${when ? ' le ' + when : ''}.`, aboutNotReviewed: "Pas encore relu par un professionnel de santé.",
  aboutSources: s => `Sources de référence : ${s}.`,
  credits: {"title": "Crédits techniques", "intro": "Petit Nuvem utilise des composants libres et des polices de plusieurs auteurs. Tu peux consulter les licences originales ici, même hors connexion.", "mobile": "Logiciels de l’application mobile", "android": "Composants Android", "fonts": "Polices de caractères", "collapse": "Replier"},
    legalTitle: 'Informations légales', legalPrivacy: 'Politique de confidentialité', legalTerms: "Conditions d'utilisation", legalMedical: 'Avertissement médical',
  legalDraft: 'Brouillon, pas encore relu par un juriste.', legalNoContact: '(contact à préciser)'
});

// Diário dos pais: texto e gravações de voz.
Object.assign(window.DiaryI18n.pt, {
  journalTitle: 'Diário', journalHint: 'Escreve ou grava como correu o dia. A cópia da conta inclui os textos dos dois diários.', journalNew: '+ Nova entrada',
  journalEmpty: 'Ainda não escreveste nada. Como correu hoje?', journalTitleField: 'Título (opcional)', journalText: 'O que queres guardar?',
  journalPlaceholder: 'A primeira colherada, uma careta, um dia difícil…', date: 'Data',
  recStart: 'Gravar voz', recStop: 'Parar', recDelete: 'Apagar gravação', recording: 'A gravar', voiceNote: 'Gravação de voz', listen: 'Ouvir', edit: 'Editar',
  recHint: n => `Até ${n} minutos. A gravação fica fora da cópia da conta.`, recUnsupported: 'Este browser não permite gravar voz.',
  micDenied: 'Não foi possível usar o microfone. Verifica a permissão.', journalNeed: 'Escreve algo ou grava a tua voz.', audioFail: 'Não foi possível guardar a gravação.',
  journalDelete: 'Apagar esta entrada do diário? Não é possível desfazer.', optJournal: 'Diário', optJournalHint: 'Escreve ou fala sobre o dia',
  backupNoAudio: 'As fotos e as gravações ficam fora da conta. Para as levar contigo, exporta um ficheiro e verifica-o antes de mudares de telemóvel.', dictateTip: 'Para ditar em vez de escrever, usa o microfone do teclado do telemóvel.'
});
Object.assign(window.DiaryI18n.en, {
  journalTitle: 'Journal', journalHint: 'Write or record how the day went. Account backups include text from both journals.', journalNew: '+ New entry',
  journalEmpty: 'Nothing written yet. How did today go?', journalTitleField: 'Title (optional)', journalText: 'What would you like to keep?',
  journalPlaceholder: 'The first spoonful, a funny face, a hard day…', date: 'Date',
  recStart: 'Record voice', recStop: 'Stop', recDelete: 'Delete recording', recording: 'Recording', voiceNote: 'Voice recording', listen: 'Listen', edit: 'Edit',
  recHint: n => `Up to ${n} minutes. Account backups exclude recordings.`, recUnsupported: 'This browser cannot record voice.',
  micDenied: 'Could not use the microphone. Check the permission.', journalNeed: 'Write something or record your voice.', audioFail: 'The recording could not be saved.',
  journalDelete: 'Delete this journal entry? This cannot be undone.', optJournal: 'Journal', optJournalHint: 'Write or talk about the day',
  backupNoAudio: 'Photos and recordings are not backed up to your account. Export and check a file before switching phones.', dictateTip: "To dictate instead of typing, use the microphone on your phone's keyboard."
});
Object.assign(window.DiaryI18n.es, {
  journalTitle: 'Diario', journalHint: 'Escribe o graba cómo ha ido el día. La copia de la cuenta incluye el texto de ambos diarios.', journalNew: '+ Nueva entrada',
  journalEmpty: 'Aún no has escrito nada. ¿Cómo fue hoy?', journalTitleField: 'Título (opcional)', journalText: '¿Qué quieres guardar?',
  journalPlaceholder: 'La primera cucharada, una mueca, un día difícil…', date: 'Fecha',
  recStart: 'Grabar voz', recStop: 'Parar', recDelete: 'Borrar grabación', recording: 'Grabando', voiceNote: 'Grabación de voz', listen: 'Escuchar', edit: 'Editar',
  recHint: n => `Hasta ${n} minutos. La grabación queda fuera de la copia de la cuenta.`, recUnsupported: 'Este navegador no permite grabar voz.',
  micDenied: 'No se pudo usar el micrófono. Comprueba el permiso.', journalNeed: 'Escribe algo o graba tu voz.', audioFail: 'No se pudo guardar la grabación.',
  journalDelete: '¿Borrar esta entrada del diario? No se puede deshacer.', optJournal: 'Diario', optJournalHint: 'Escribe o habla sobre el día',
  backupNoAudio: 'La cuenta no incluye fotos ni grabaciones. Exporta un archivo y compruébalo antes de cambiar de móvil.', dictateTip: 'Para dictar en vez de escribir, usa el micrófono del teclado del móvil.'
});
Object.assign(window.DiaryI18n.fr, {
  journalTitle: 'Journal', journalHint: "Racontez votre journée par écrit ou à voix haute. La sauvegarde du compte comprend les textes des deux journaux.", journalNew: '+ Nouvelle entrée',
  journalEmpty: "Rien d'écrit pour le moment. Comment s'est passée la journée ?", journalTitleField: 'Titre (facultatif)', journalText: 'Que voulez-vous garder ?',
  journalPlaceholder: 'La première cuillère, une grimace, une journée difficile…', date: 'Date',
  recStart: 'Enregistrer la voix', recStop: 'Arrêter', recDelete: "Supprimer l'enregistrement", recording: 'Enregistrement', voiceNote: 'Enregistrement vocal', listen: 'Écouter', edit: 'Modifier',
  recHint: n => `Jusqu’à ${n} minutes. La sauvegarde du compte exclut les enregistrements.`, recUnsupported: "Ce navigateur ne permet pas d'enregistrer la voix.",
  micDenied: "Impossible d'utiliser le micro. Vérifiez l'autorisation.", journalNeed: 'Écrivez quelque chose ou enregistrez votre voix.', audioFail: "L'enregistrement n'a pas pu être sauvegardé.",
  journalDelete: 'Supprimer cette entrée du journal ? Cette action est définitive.', optJournal: 'Journal', optJournalHint: 'Écrivez ou parlez de la journée',
  backupNoAudio: 'Les photos et les enregistrements sont exclus de la copie du compte. Exportez un fichier et vérifiez-le avant de changer de téléphone.', dictateTip: 'Pour dicter au lieu de taper, utilisez le micro du clavier de votre téléphone.'
});

// Diário com toque pessoal: capa, idade em cada memória, sentimentos, ideias para escrever e foto.
Object.assign(window.DiaryI18n.pt, {
  journalOf: n => `Diário de ${n}`, journalYours: 'O teu diário', memories: n => n === 1 ? '1 memória' : `${n} memórias`, since: d => `desde ${d}`,
  ageLong: (m, d) => [m ? (m === 1 ? '1 mês' : `${m} meses`) : '', d ? (d === 1 ? '1 dia' : `${d} dias`) : ''].filter(Boolean).join(' e ') || 'recém-nascido',
  ageThen: (n, a) => n ? `${n} tinha ${a}` : a,
  moodTitle: 'Como te sentiste?', moods: { joy: 'Alegria', proud: 'Orgulho', tender: 'Ternura', laugh: 'Riso', tired: 'Cansaço', worry: 'Preocupação' },
  promptsTitle: 'Sem ideias? Experimenta uma destas:',
  prompts: ['A careta de hoje', 'O que mais me surpreendeu', 'Um momento que quero guardar', 'O que correu mal e me fez rir', 'O que aprendi hoje', 'Uma coisa que lhe quero contar um dia'],
  thatDay: 'Nesse dia provou', addPhoto: 'Juntar uma foto', removePhoto: 'Tirar a foto', photoFail: 'Não foi possível usar essa foto.', photoHint: 'A foto fica neste dispositivo. Para a guardar fora da app, exporta uma cópia.',
  journalFirst: 'A primeira página está em branco. Escreve, grava ou junta uma foto do momento.'
});
Object.assign(window.DiaryI18n.en, {
  journalOf: n => `${n}'s journal`, journalYours: 'Your journal', memories: n => n === 1 ? '1 memory' : `${n} memories`, since: d => `since ${d}`,
  ageLong: (m, d) => [m ? (m === 1 ? '1 month' : `${m} months`) : '', d ? (d === 1 ? '1 day' : `${d} days`) : ''].filter(Boolean).join(' and ') || 'newborn',
  ageThen: (n, a) => n ? `${n} was ${a} old` : a,
  moodTitle: 'How did you feel?', moods: { joy: 'Joy', proud: 'Pride', tender: 'Tenderness', laugh: 'Laughter', tired: 'Tiredness', worry: 'Worry' },
  promptsTitle: 'Stuck? Try one of these:',
  prompts: ["Today's funny face", 'What surprised me most', 'A moment I want to keep', 'What went wrong and made me laugh', 'What I learned today', 'Something I want to tell them one day'],
  thatDay: 'That day they tried', addPhoto: 'Add a photo', removePhoto: 'Remove the photo', photoFail: 'That photo could not be used.', photoHint: 'The photo stays on this device. Export a backup to save it outside the app.',
  journalFirst: 'The first page is blank. Write, record or add a photo of the moment.'
});
Object.assign(window.DiaryI18n.es, {
  journalOf: n => `Diario de ${n}`, journalYours: 'Tu diario', memories: n => n === 1 ? '1 recuerdo' : `${n} recuerdos`, since: d => `desde el ${d}`,
  ageLong: (m, d) => [m ? (m === 1 ? '1 mes' : `${m} meses`) : '', d ? (d === 1 ? '1 día' : `${d} días`) : ''].filter(Boolean).join(' y ') || 'recién nacido',
  ageThen: (n, a) => n ? `${n} tenía ${a}` : a,
  moodTitle: '¿Cómo te sentiste?', moods: { joy: 'Alegría', proud: 'Orgullo', tender: 'Ternura', laugh: 'Risa', tired: 'Cansancio', worry: 'Preocupación' },
  promptsTitle: '¿Sin ideas? Prueba una de estas:',
  prompts: ['La mueca de hoy', 'Lo que más me sorprendió', 'Un momento que quiero guardar', 'Lo que salió mal y me hizo reír', 'Lo que aprendí hoy', 'Algo que quiero contarle algún día'],
  thatDay: 'Ese día probó', addPhoto: 'Añadir una foto', removePhoto: 'Quitar la foto', photoFail: 'No se pudo usar esa foto.', photoHint: 'La foto se guarda en este dispositivo. Exporta una copia para conservarla fuera de la aplicación.',
  journalFirst: 'La primera página está en blanco. Escribe, graba o añade una foto del momento.'
});
Object.assign(window.DiaryI18n.fr, {
  journalOf: n => `Journal de ${n}`, journalYours: 'Votre journal', memories: n => n === 1 ? '1 souvenir' : `${n} souvenirs`, since: d => `depuis le ${d}`,
  ageLong: (m, d) => [m ? `${m} mois` : '', d ? (d === 1 ? '1 jour' : `${d} jours`) : ''].filter(Boolean).join(' et ') || 'nouveau-né',
  ageThen: (n, a) => n ? `${n} avait ${a}` : a,
  moodTitle: 'Comment vous sentiez-vous ?', moods: { joy: 'Joie', proud: 'Fierté', tender: 'Tendresse', laugh: 'Rire', tired: 'Fatigue', worry: 'Inquiétude' },
  promptsTitle: "En panne d'idées ? Essayez l'une de celles-ci :",
  prompts: ["La grimace du jour", 'Ce qui m\'a le plus surprise', 'Un moment que je veux garder', "Ce qui a raté et m'a fait rire", "Ce que j'ai appris aujourd'hui", 'Une chose que je veux lui raconter un jour'],
  thatDay: 'Ce jour-là, bébé a goûté', addPhoto: 'Ajouter une photo', removePhoto: 'Retirer la photo', photoFail: "Cette photo n'a pas pu être utilisée.", photoHint: 'La photo reste sur cet appareil. Exportez une sauvegarde pour la conserver en dehors de l’application.',
  journalFirst: 'La première page est blanche. Écrivez, enregistrez ou ajoutez une photo du moment.'
});

// Boas-vindas por passos e cartão "Para começar".
Object.assign(window.DiaryI18n.pt, {
  next: 'Seguinte', back: 'Voltar', yes: 'Sim', notYet: 'Ainda não', stepOf: (a, b) => `Passo ${a} de ${b}`,
  obQ1: 'Em que precisas de mais ajuda?', obQ1Hint: 'Podes escolher mais do que uma.',
  goals: { safe: ['Começar com segurança', 'Texturas, cortes e a diferença entre reflexo de vómito e engasgamento.'],
    allergens: ['Introduzir alergénios', 'Um de cada vez, com um registo claro do que já foi oferecido.'],
    meals: ['Ideias para as refeições', 'Receitas por fase, plano da semana e lista de compras.'],
    what: ['Saber o que oferecer', 'Como servir cada alimento em cada idade.'],
    browse: ['Só estou a ver', 'Sem pressa. Fica tudo aqui para quando precisares.'] },
  obQ2: 'O bebé já começou a comer?', obQ2Hint: 'Purés, pedaços ou alergénios: tudo conta.',
  obQ3: 'Como se chama o bebé?', obQ3Hint: 'O nome é opcional. Se ativares a cópia na conta, o nome também fica lá guardado.',
  obQ4: 'Só mais uma coisa',
  startTitle: 'Para começar', startHide: 'Ocultar', startFoods: 'Ver os alimentos e como os servir', startLog: 'Regista o primeiro alimento'
});
Object.assign(window.DiaryI18n.en, {
  next: 'Next', back: 'Back', yes: 'Yes', notYet: 'Not yet', stepOf: (a, b) => `Step ${a} of ${b}`,
  obQ1: 'Where do you need the most help?', obQ1Hint: 'You can choose more than one.',
  goals: { safe: ['Starting safely', 'Textures, shapes and the difference between gagging and choking.'],
    allergens: ['Introducing allergens', 'One at a time, with a clear record of what has been offered.'],
    meals: ['Meal ideas', 'Recipes by stage, a weekly plan and a shopping list.'],
    what: ['Knowing what to offer', 'How to serve each food at each age.'],
    browse: ['Just looking', 'No rush. It will all be here when you need it.'] },
  obQ2: 'Has your baby started eating yet?', obQ2Hint: 'Purées, finger foods or allergens: it all counts.',
  obQ3: "What is your baby's name?", obQ3Hint: 'The name is optional. If you turn on account backups, the name is included.',
  obQ4: 'One last thing',
  startTitle: 'Getting started', startHide: 'Hide', startFoods: 'See the foods and how to serve them', startLog: 'Log the first food'
});
Object.assign(window.DiaryI18n.es, {
  next: 'Siguiente', back: 'Volver', yes: 'Sí', notYet: 'Todavía no', stepOf: (a, b) => `Paso ${a} de ${b}`,
  obQ1: '¿En qué necesitas más ayuda?', obQ1Hint: 'Puedes elegir más de una.',
  goals: { safe: ['Empezar con seguridad', 'Texturas, cortes y la diferencia entre arcadas y atragantamiento.'],
    allergens: ['Introducir alérgenos', 'De uno en uno, con un registro claro de lo que ya se ha ofrecido.'],
    meals: ['Ideas para las comidas', 'Recetas por etapa, plan semanal y lista de la compra.'],
    what: ['Saber qué ofrecer', 'Cómo servir cada alimento a cada edad.'],
    browse: ['Solo estoy mirando', 'Sin prisa. Todo estará aquí cuando lo necesites.'] },
  obQ2: '¿El bebé ya ha empezado a comer?', obQ2Hint: 'Purés, trozos o alérgenos: todo cuenta.',
  obQ3: '¿Cómo se llama el bebé?', obQ3Hint: 'El nombre es opcional. Si activas la copia en tu cuenta, se incluye el nombre.',
  obQ4: 'Solo una cosa más',
  startTitle: 'Para empezar', startHide: 'Ocultar', startFoods: 'Ver los alimentos y cómo servirlos', startLog: 'Registra el primer alimento'
});
Object.assign(window.DiaryI18n.fr, {
  next: 'Suivant', back: 'Retour', yes: 'Oui', notYet: 'Pas encore', stepOf: (a, b) => `Étape ${a} sur ${b}`,
  obQ1: "Où avez-vous le plus besoin d'aide ?", obQ1Hint: 'Vous pouvez en choisir plusieurs.',
  goals: { safe: ['Commencer en sécurité', "Textures, découpes et la différence entre haut-le-cœur et étouffement."],
    allergens: ['Introduire les allergènes', "Un à la fois, avec une trace claire de ce qui a déjà été proposé."],
    meals: ['Des idées de repas', 'Recettes par étape, menu de la semaine et liste de courses.'],
    what: ['Savoir quoi proposer', 'Comment servir chaque aliment à chaque âge.'],
    browse: ['Je regarde seulement', "Rien ne presse. Tout sera là quand vous en aurez besoin."] },
  obQ2: 'Bébé a-t-il déjà commencé à manger ?', obQ2Hint: 'Purées, morceaux ou allergènes : tout compte.',
  obQ3: "Comment s'appelle bébé ?", obQ3Hint: "Le prénom est facultatif. Si vous activez la sauvegarde dans votre compte, le prénom y figurera.",
  obQ4: 'Une dernière chose',
  startTitle: 'Pour commencer', startHide: 'Masquer', startFoods: 'Voir les aliments et comment les servir', startLog: 'Notez le premier aliment'
});

// Plano guiado, perfil do bebé e pesquisa de receitas no ecrã Alimentos.
// A REVER POR PROFISSIONAL DE SAÚDE: notas sobre eczema, prematuridade e alergias.
Object.assign(window.DiaryI18n.pt, {
  pathTitle: 'Plano guiado', pathIntro: n => `Uma ordem sugerida para o bebé ir provando os alimentos: cerca de ${n} novos por semana e, no máximo, um alergénio novo de cada vez.`,
  pathNote: 'É só uma sugestão. Vai ao ritmo do bebé e segue as indicações do pediatra.',
  pathWeekN: n => `Semana ${n}`, pathNow: 'Atual', pathOpen: 'Ver o plano', pathToday: n => `Plano guiado · semana ${n}`, pathTodayHint: 'Os próximos alimentos a provar.',
  pathLate: 'Depois dos 12 meses', pathDone: 'Plano completo. Parabéns!', pathCount: (a, b) => `${a} de ${b} alimentos provados`,
  pathExcluded: n => n === 1 ? '1 alimento fica fora do plano por causa do perfil ou de uma reação registada.' : `${n} alimentos ficam fora do plano por causa do perfil ou de uma reação registada.`,
  profTitle: 'Perfil do bebé', profOpen: 'Perfil do bebé', profHint: 'O perfil é opcional e ajuda a adaptar o plano e os avisos. Entra na cópia da conta se a ativares.',
  obQm: 'Como preferes oferecer os alimentos?', obQmHint: 'Não há resposta certa, e podes mudar quando quiseres.',
  methods: { blw: ['Pedaços (BLW)', 'O bebé pega nos alimentos e come sozinho.'], spoon: ['Colher', 'Purés e papas dados à colher.'], both: ['As duas', 'Umas vezes pedaços, outras vezes colher.'], unsure: ['Ainda não sei', 'Podes decidir mais tarde.'] },
  profAvoid: 'Alergias já confirmadas', profAvoidHint: 'Os alimentos destes grupos saem do plano e ficam assinalados.',
  profDiet: 'Alimentação da família', diets: { none: 'Sem restrições', veg: 'Vegetariana', vegan: 'Vegana' },
  profPremature: 'Nasceu antes das 37 semanas', profPrematureNote: 'Nos bebés prematuros, o momento certo para começar pode ser diferente. Fala com o pediatra.',
  profEczema: 'Tem eczema', profEczemaNote: 'Bebés com eczema, sobretudo se for grave, podem ter maior risco de alergia alimentar. Fala com o pediatra antes de introduzir os alergénios.',
  profVeganNote: 'Uma alimentação vegana no primeiro ano deve ser acompanhada por um profissional de saúde.',
  avoidWarn: name => `Marcaste alergia a ${name} no perfil do bebé. Segue as indicações do médico antes de oferecer este alimento.`,
  dietNote: 'Este alimento não faz parte da alimentação que escolheste no perfil do bebé.',
  recipeAvoid: names => `Atenção: esta receita leva ${names}, que marcaste como alergia no perfil do bebé.`,
  avoidMark: 'alergia assinalada', startProfile: 'Completa o perfil do bebé'
});
Object.assign(window.DiaryI18n.en, {
  pathTitle: 'Guided plan', pathIntro: n => `A suggested order for your baby to try foods: about ${n} new ones a week and no more than one new allergen at a time.`,
  pathNote: "It is only a suggestion. Go at your baby's pace and follow your paediatrician's advice.",
  pathWeekN: n => `Week ${n}`, pathNow: 'Current', pathOpen: 'See the plan', pathToday: n => `Guided plan · week ${n}`, pathTodayHint: 'The next foods to try.',
  pathLate: 'After 12 months', pathDone: 'Plan complete. Well done!', pathCount: (a, b) => `${a} of ${b} foods tried`,
  pathExcluded: n => n === 1 ? "1 food is left out of the plan because of the profile or a recorded reaction." : `${n} foods are left out of the plan because of the profile or a recorded reaction.`,
  profTitle: "Baby's profile", profOpen: "Baby's profile", profHint: 'The optional profile helps tailor the plan and alerts. It is included if you turn on account backups.',
  obQm: 'How would you like to offer food?', obQmHint: 'There is no right answer, and you can change it any time.',
  methods: { blw: ['Finger foods (BLW)', 'Your baby picks food up and feeds themselves.'], spoon: ['Spoon', 'Purées and porridge offered on a spoon.'], both: ['Both', 'Sometimes finger foods, sometimes the spoon.'], unsure: ["I'm not sure yet", 'You can decide later.'] },
  profAvoid: 'Confirmed allergies', profAvoidHint: 'Foods in these groups are left out of the plan and flagged.',
  profDiet: 'Family diet', diets: { none: 'No restrictions', veg: 'Vegetarian', vegan: 'Vegan' },
  profPremature: 'Born before 37 weeks', profPrematureNote: 'For babies born early, the right time to start may be different. Talk to your paediatrician.',
  profEczema: 'Has eczema', profEczemaNote: 'Babies with eczema, especially severe eczema, may be at higher risk of food allergy. Talk to your paediatrician before introducing allergens.',
  profVeganNote: 'A vegan diet in the first year should be supervised by a health professional.',
  avoidWarn: name => `You marked an allergy to ${name} in your baby's profile. Follow your doctor's advice before offering this food.`,
  dietNote: "This food is not part of the diet you chose in your baby's profile.",
  recipeAvoid: names => `Note: this recipe contains ${names}, which you marked as an allergy in your baby's profile.`,
  avoidMark: 'allergy flagged', startProfile: "Complete your baby's profile"
});
Object.assign(window.DiaryI18n.es, {
  pathTitle: 'Plan guiado', pathIntro: n => `Un orden sugerido para que el bebé vaya probando alimentos: unos ${n} nuevos por semana y, como máximo, un alérgeno nuevo cada vez.`,
  pathNote: 'Es solo una sugerencia. Ve al ritmo del bebé y sigue las indicaciones del pediatra.',
  pathWeekN: n => `Semana ${n}`, pathNow: 'Actual', pathOpen: 'Ver el plan', pathToday: n => `Plan guiado · semana ${n}`, pathTodayHint: 'Los próximos alimentos por probar.',
  pathLate: 'Después de los 12 meses', pathDone: 'Plan completo. ¡Enhorabuena!', pathCount: (a, b) => `${a} de ${b} alimentos probados`,
  pathExcluded: n => n === 1 ? '1 alimento queda fuera del plan por el perfil o una reacción registrada.' : `${n} alimentos quedan fuera del plan por el perfil o una reacción registrada.`,
  profTitle: 'Perfil del bebé', profOpen: 'Perfil del bebé', profHint: 'El perfil es opcional y ayuda a adaptar el plan y los avisos. Se incluye en la copia de la cuenta si la activas.',
  obQm: '¿Cómo prefieres ofrecer los alimentos?', obQmHint: 'No hay respuesta correcta, y puedes cambiarla cuando quieras.',
  methods: { blw: ['Trozos (BLW)', 'El bebé coge los alimentos y come solo.'], spoon: ['Cuchara', 'Purés y papillas con cuchara.'], both: ['Las dos', 'Unas veces trozos, otras veces cuchara.'], unsure: ['Todavía no lo sé', 'Puedes decidirlo más adelante.'] },
  profAvoid: 'Alergias ya confirmadas', profAvoidHint: 'Los alimentos de estos grupos salen del plan y quedan señalados.',
  profDiet: 'Alimentación de la familia', diets: { none: 'Sin restricciones', veg: 'Vegetariana', vegan: 'Vegana' },
  profPremature: 'Nació antes de las 37 semanas', profPrematureNote: 'En los bebés prematuros, el momento adecuado para empezar puede ser distinto. Habla con el pediatra.',
  profEczema: 'Tiene eccema', profEczemaNote: 'Los bebés con eccema, sobre todo si es grave, pueden tener más riesgo de alergia alimentaria. Habla con el pediatra antes de introducir los alérgenos.',
  profVeganNote: 'Una alimentación vegana en el primer año debe estar supervisada por un profesional de la salud.',
  avoidWarn: name => `Has marcado alergia a ${name} en el perfil del bebé. Sigue las indicaciones del médico antes de ofrecer este alimento.`,
  dietNote: 'Este alimento no forma parte de la alimentación que elegiste en el perfil del bebé.',
  recipeAvoid: names => `Atención: esta receta lleva ${names}, que marcaste como alergia en el perfil del bebé.`,
  avoidMark: 'alergia señalada', startProfile: 'Completa el perfil del bebé'
});
Object.assign(window.DiaryI18n.fr, {
  pathTitle: 'Plan guidé', pathIntro: n => `Un ordre suggéré pour faire découvrir les aliments à bébé : environ ${n} nouveaux par semaine et, au plus, un nouvel allergène à la fois.`,
  pathNote: "Ce n'est qu'une suggestion. Allez au rythme de bébé et suivez les conseils du pédiatre.",
  pathWeekN: n => `Semaine ${n}`, pathNow: 'En cours', pathOpen: 'Voir le plan', pathToday: n => `Plan guidé · semaine ${n}`, pathTodayHint: 'Les prochains aliments à découvrir.',
  pathLate: 'Après 12 mois', pathDone: 'Plan terminé. Bravo !', pathCount: (a, b) => `${a} aliments goûtés sur ${b}`,
  pathExcluded: n => n === 1 ? '1 aliment est exclu du plan en raison du profil ou d’une réaction enregistrée.' : `${n} aliments sont exclus du plan en raison du profil ou d’une réaction enregistrée.`,
  profTitle: 'Profil de bébé', profOpen: 'Profil de bébé', profHint: "Le profil facultatif permet d’adapter le menu et les alertes. Il figure dans la sauvegarde du compte si vous l’activez.",
  obQm: 'Comment préférez-vous proposer les aliments ?', obQmHint: "Il n'y a pas de bonne réponse, et vous pouvez changer à tout moment.",
  methods: { blw: ['Morceaux (DME)', 'Bébé attrape les aliments et mange seul.'], spoon: ['Cuillère', 'Purées et bouillies données à la cuillère.'], both: ['Les deux', 'Parfois des morceaux, parfois la cuillère.'], unsure: ['Je ne sais pas encore', 'Vous pourrez décider plus tard.'] },
  profAvoid: 'Allergies déjà confirmées', profAvoidHint: 'Les aliments de ces groupes sortent du plan et sont signalés.',
  profDiet: 'Alimentation de la famille', diets: { none: 'Sans restriction', veg: 'Végétarienne', vegan: 'Végane' },
  profPremature: 'Né avant 37 semaines', profPrematureNote: 'Chez les bébés prématurés, le bon moment pour commencer peut être différent. Parlez-en au pédiatre.',
  profEczema: "A de l'eczéma", profEczemaNote: "Les bébés qui ont de l'eczéma, surtout sévère, peuvent avoir un risque plus élevé d'allergie alimentaire. Parlez-en au pédiatre avant d'introduire les allergènes.",
  profVeganNote: 'Une alimentation végane la première année doit être suivie par un professionnel de santé.',
  avoidWarn: name => `Vous avez indiqué une allergie (${name}) dans le profil de bébé. Suivez les conseils du médecin avant de proposer cet aliment.`,
  dietNote: "Cet aliment ne fait pas partie de l'alimentation choisie dans le profil de bébé.",
  recipeAvoid: names => `Attention : cette recette contient ${names}, indiqué comme allergie dans le profil de bébé.`,
  avoidMark: 'allergie signalée', startProfile: 'Complétez le profil de bébé'
});

// Guias com ilustração e tempo de leitura.
Object.assign(window.DiaryI18n.pt, { readMin: n => `${n} min de leitura`, guidesAll: n => `Ver os ${n} guias` });
Object.assign(window.DiaryI18n.en, { readMin: n => `${n} min read`, guidesAll: n => `See all ${n} guides` });
Object.assign(window.DiaryI18n.es, { readMin: n => `${n} min de lectura`, guidesAll: n => `Ver las ${n} guías` });
Object.assign(window.DiaryI18n.fr, { readMin: n => `${n} min de lecture`, guidesAll: n => `Voir les ${n} guides` });

// Registo por refeição.
Object.assign(window.DiaryI18n.pt, {
  meals: { breakfast: 'Pequeno-almoço', lunch: 'Almoço', snack: 'Lanche', dinner: 'Jantar' }, mealOther: 'Sem refeição', mealLabel: 'Refeição',
  mealPick: 'Qual refeição?', mealEmpty: 'Ainda sem alimentos', addToMeal: name => `Adicionar alimentos: ${name}`, addN: n => n ? `Adicionar (${n})` : 'Adicionar',
  pickFoodsHint: 'Toca nos alimentos que o bebé comeu. Depois podes dizer se gostou.', newTag: 'novo',
  mealAdded: (n, meal) => n === 1 ? `1 alimento adicionado: ${meal}` : `${n} alimentos adicionados: ${meal}`,
  optMeal: 'Refeição', optMealHint: 'Os alimentos que o bebé comeu'
});
Object.assign(window.DiaryI18n.en, {
  meals: { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' }, mealOther: 'No meal', mealLabel: 'Meal',
  mealPick: 'Which meal?', mealEmpty: 'No foods yet', addToMeal: name => `Add foods: ${name}`, addN: n => n ? `Add (${n})` : 'Add',
  pickFoodsHint: 'Tap the foods your baby ate. You can say how it went afterwards.', newTag: 'new',
  mealAdded: (n, meal) => n === 1 ? `1 food added: ${meal}` : `${n} foods added: ${meal}`,
  optMeal: 'Meal', optMealHint: 'The foods your baby ate'
});
Object.assign(window.DiaryI18n.es, {
  meals: { breakfast: 'Desayuno', lunch: 'Comida', snack: 'Merienda', dinner: 'Cena' }, mealOther: 'Sin comida asignada', mealLabel: 'Momento del día',
  mealPick: '¿En qué comida?', mealEmpty: 'Aún sin alimentos', addToMeal: name => `Añadir alimentos: ${name}`, addN: n => n ? `Añadir (${n})` : 'Añadir',
  pickFoodsHint: 'Toca los alimentos que comió el bebé. Después puedes indicar si le gustó.', newTag: 'nuevo',
  mealAdded: (n, meal) => n === 1 ? `1 alimento añadido: ${meal}` : `${n} alimentos añadidos: ${meal}`,
  optMeal: 'Comida', optMealHint: 'Los alimentos que comió el bebé'
});
Object.assign(window.DiaryI18n.fr, {
  meals: { breakfast: 'Petit-déjeuner', lunch: 'Déjeuner', snack: 'Goûter', dinner: 'Dîner' }, mealOther: 'Sans repas', mealLabel: 'Repas',
  mealPick: 'Quel repas ?', mealEmpty: "Pas encore d'aliments", addToMeal: name => `Ajouter des aliments : ${name}`, addN: n => n ? `Ajouter (${n})` : 'Ajouter',
  pickFoodsHint: 'Touchez les aliments que bébé a mangés. Vous pourrez ensuite noter comment ça s\'est passé.', newTag: 'nouveau',
  mealAdded: (n, meal) => n === 1 ? `1 aliment ajouté : ${meal}` : `${n} aliments ajoutés : ${meal}`,
  optMeal: 'Repas', optMealHint: 'Les aliments que bébé a mangés'
});

// Registar receitas numa refeição.
Object.assign(window.DiaryI18n.pt, { pickRecipesHint: 'Escolhe a receita: cada ingrediente fica registado como um alimento.', fromRecipe: name => `Receita: ${name}`, logRecipe: 'Registar numa refeição' });
Object.assign(window.DiaryI18n.en, { pickRecipesHint: 'Choose a recipe: each ingredient is logged as a food.', fromRecipe: name => `Recipe: ${name}`, logRecipe: 'Log as a meal' });
Object.assign(window.DiaryI18n.es, { pickRecipesHint: 'Elige la receta: cada ingrediente queda registrado como un alimento.', fromRecipe: name => `Receta: ${name}`, logRecipe: 'Registrar en una comida' });
Object.assign(window.DiaryI18n.fr, { pickRecipesHint: 'Choisissez la recette : chaque ingrédient est noté comme un aliment.', fromRecipe: name => `Recette : ${name}`, logRecipe: 'Noter dans un repas' });

// Favoritos e lista de alimentos com fotos.
Object.assign(window.DiaryI18n.pt, { favs: 'Favoritos', favAdd: 'Guardar nos favoritos', favOn: 'Nos favoritos', allergenShort: 'Alergénio' });
Object.assign(window.DiaryI18n.en, { favs: 'Favourites', favAdd: 'Save to favourites', favOn: 'In favourites', allergenShort: 'Allergen' });
Object.assign(window.DiaryI18n.es, { favs: 'Favoritos', favAdd: 'Guardar en favoritos', favOn: 'En favoritos', allergenShort: 'Alérgeno' });
Object.assign(window.DiaryI18n.fr, { favs: 'Favoris', favAdd: 'Ajouter aux favoris', favOn: 'Dans les favoris', allergenShort: 'Allergène' });

// Receitas por refeição.
Object.assign(window.DiaryI18n.pt, { recipesShowAll: 'Ver todas as receitas' });
Object.assign(window.DiaryI18n.en, { recipesShowAll: 'See all recipes' });
Object.assign(window.DiaryI18n.es, { recipesShowAll: 'Ver todas las recetas' });
Object.assign(window.DiaryI18n.fr, { recipesShowAll: 'Voir toutes les recettes' });

// Diário em forma de caderno: perguntas para responder.
Object.assign(window.DiaryI18n.pt, { otherQuestion: 'outra pergunta', questions: ['O que é que o bebé provou hoje e como reagiu?', 'Qual foi a careta mais engraçada de hoje?', 'O que mais te surpreendeu hoje?', 'Que momento de hoje queres guardar para sempre?', 'O que correu mal e acabou por te fazer rir?', 'O que gostavas de lhe contar um dia sobre hoje?', 'Como te sentiste hoje à mesa?'] });
Object.assign(window.DiaryI18n.en, { otherQuestion: 'another question', questions: ['What did your baby try today, and how did it go?', "What was today's funniest face?", 'What surprised you most today?', 'Which moment from today do you want to keep forever?', 'What went wrong and ended up making you laugh?', 'What would you like to tell them one day about today?', 'How did you feel at the table today?'] });
Object.assign(window.DiaryI18n.es, { otherQuestion: 'otra pregunta', questions: ['¿Qué probó hoy el bebé y cómo reaccionó?', '¿Cuál fue la mueca más divertida de hoy?', '¿Qué fue lo que más te sorprendió hoy?', '¿Qué momento de hoy quieres guardar para siempre?', '¿Qué salió mal y acabó haciéndote reír?', '¿Qué te gustaría contarle algún día sobre hoy?', '¿Cómo te sentiste hoy en la mesa?'] });
Object.assign(window.DiaryI18n.fr, { otherQuestion: 'une autre question', questions: ["Qu'est-ce que bébé a goûté aujourd'hui, et comment a-t-il réagi ?", "Quelle a été la grimace la plus drôle aujourd'hui ?", "Qu'est-ce qui vous a le plus surprise aujourd'hui ?", "Quel moment d'aujourd'hui voulez-vous garder pour toujours ?", "Qu'est-ce qui a raté et a fini par vous faire rire ?", "Qu'aimeriez-vous lui raconter un jour sur cette journée ?", "Comment vous êtes-vous sentie à table aujourd'hui ?"] });

// Diário com uma página por dia.
Object.assign(window.DiaryI18n.pt, { jToday: 'Hoje', jPrev: 'Página anterior', jNext: 'Página seguinte', jPageOf: (a, b) => `página ${a} de ${b}`, jContinue: 'Continua a escrever…', jSavePage: 'Guardar na página', jSaved: 'Guardado na página deste dia',
  jMedia: 'Foto ou voz', jNoQuestion: 'sem pergunta', jDayMood: 'Como foi o dia?', jPages: 'Páginas', jGoTo: 'Abrir outro dia', jPagesCount: n => n === 1 ? '1 página escrita' : `${n} páginas escritas` });
Object.assign(window.DiaryI18n.en, { jToday: 'Today', jPrev: 'Previous page', jNext: 'Next page', jPageOf: (a, b) => `page ${a} of ${b}`, jContinue: 'Keep writing…', jSavePage: 'Save to the page', jSaved: "Saved to this day's page",
  jMedia: 'Photo or voice', jNoQuestion: 'no question', jDayMood: 'How was the day?', jPages: 'Pages', jGoTo: 'Open another day', jPagesCount: n => n === 1 ? '1 page written' : `${n} pages written` });
Object.assign(window.DiaryI18n.es, { jToday: 'Hoy', jPrev: 'Página anterior', jNext: 'Página siguiente', jPageOf: (a, b) => `página ${a} de ${b}`, jContinue: 'Sigue escribiendo…', jSavePage: 'Guardar en la página', jSaved: 'Guardado en la página de este día',
  jMedia: 'Foto o voz', jNoQuestion: 'sin pregunta', jDayMood: '¿Cómo fue el día?', jPages: 'Páginas', jGoTo: 'Abrir otro día', jPagesCount: n => n === 1 ? '1 página escrita' : `${n} páginas escritas` });
Object.assign(window.DiaryI18n.fr, { jToday: "Aujourd'hui", jPrev: 'Page précédente', jNext: 'Page suivante', jPageOf: (a, b) => `page ${a} sur ${b}`, jContinue: 'Continuez à écrire…', jSavePage: 'Enregistrer sur la page', jSaved: 'Enregistré sur la page de ce jour',
  jMedia: 'Photo ou voix', jNoQuestion: 'sans question', jDayMood: 'Comment était la journée ?', jPages: 'Pages', jGoTo: 'Ouvrir un autre jour', jPagesCount: n => n === 1 ? '1 page écrite' : `${n} pages écrites` });

// Dois cadernos (bebé e pais) e livro para imprimir.
Object.assign(window.DiaryI18n.pt, { journalBaby: 'Diário do bebé', journalParents: 'Diário dos pais',
  questionsParents: ['Como te sentes hoje?', 'De que é que te orgulhas hoje?', 'O que foi mais difícil hoje?', 'O que queres lembrar desta fase?', 'O que fizeste hoje só para ti?', 'Que ajuda te soube bem hoje?', 'O que aprendeste hoje sobre ti?'],
  jPhotoBusy: 'A preparar as fotos…', jPhotoMissing: 'Algumas fotos ficaram por carregar. Volta a abrir o livro para tentar novamente.',
  jExportTitle: 'Livro do diário', jExportHint: 'Junta todas as páginas num só livro, para imprimir ou guardar e partilhar com os filhos mais tarde.', jExportOpen: 'Ver o livro',
  jExportPrint: 'Imprimir ou guardar em PDF', jExportNote: 'O livro inclui os textos e as fotos de todas as páginas deste diário. As gravações de voz não cabem num PDF: ficam indicadas, mas só se ouvem na app.' });
Object.assign(window.DiaryI18n.en, { journalBaby: "Baby's journal", journalParents: "Parents' journal",
  questionsParents: ['How are you feeling today?', 'What are you proud of today?', 'What was hardest today?', 'What do you want to remember about this stage?', 'What did you do today just for you?', 'What help felt good today?', 'What did you learn about yourself today?'],
  jPhotoBusy: 'Preparing photos…', jPhotoMissing: 'Some photos could not be loaded. Reopen the book to try again.',
  jExportTitle: 'Journal book', jExportHint: 'Gather every page into one book, to print or save and share with your children later.', jExportOpen: 'See the book',
  jExportPrint: 'Print or save as PDF', jExportNote: 'The book includes the text and photos from every page of this journal. Voice recordings cannot go in a PDF: they are noted, but can only be played in the app.' });
Object.assign(window.DiaryI18n.es, { journalBaby: 'Diario del bebé', journalParents: 'Diario de los padres',
  questionsParents: ['¿Cómo te sientes hoy?', '¿Qué te hizo sentir orgullo hoy?', '¿Qué fue lo más difícil hoy?', '¿Qué quieres recordar de esta etapa?', '¿Qué hiciste hoy solo para ti?', '¿Qué ayuda te vino bien hoy?', '¿Qué aprendiste hoy sobre ti?'],
  jPhotoBusy: 'Preparando las fotos…', jPhotoMissing: 'No se han podido cargar algunas fotos. Vuelve a abrir el libro para intentarlo de nuevo.',
  jExportTitle: 'Libro del diario', jExportHint: 'Reúne todas las páginas en un solo libro, para imprimir o guardar y compartir con los hijos más adelante.', jExportOpen: 'Ver el libro',
  jExportPrint: 'Imprimir o guardar en PDF', jExportNote: 'El libro incluye los textos y las fotos de todas las páginas de este diario. Las grabaciones de voz no caben en un PDF: quedan indicadas, pero solo se escuchan en la app.' });
Object.assign(window.DiaryI18n.fr, { journalBaby: 'Journal de bébé', journalParents: 'Journal des parents',
  questionsParents: ["Comment vous sentez-vous aujourd'hui ?", "De quoi êtes-vous fière aujourd'hui ?", "Qu'est-ce qui a été le plus difficile aujourd'hui ?", 'Que voulez-vous retenir de cette période ?', "Qu'avez-vous fait aujourd'hui rien que pour vous ?", "Quelle aide vous a fait du bien aujourd'hui ?", "Qu'avez-vous appris sur vous aujourd'hui ?"],
  jPhotoBusy: 'Préparation des photos…', jPhotoMissing: 'Certaines photos n’ont pas pu être chargées. Rouvrez le livre pour réessayer.',
  jExportTitle: 'Livre du journal', jExportHint: 'Réunit toutes les pages en un seul livre, à imprimer ou à garder pour le partager plus tard avec vos enfants.', jExportOpen: 'Voir le livre',
  jExportPrint: 'Imprimer ou enregistrer en PDF', jExportNote: "Le livre contient les textes et les photos de toutes les pages de ce journal. Les enregistrements vocaux ne tiennent pas dans un PDF : ils sont signalés, mais ne s'écoutent que dans l'app." });
// 12/11: aviso quando o registo não fica guardado e cartão «Instalar no telemóvel» (Definições).
Object.assign(window.DiaryI18n.pt, { installAskTitle: 'Guarda o diário no ecrã principal', installAskLead: 'Abre o diário com um toque. Para proteger os registos, guarda também uma cópia.', installAskIos: 'No iPhone, segue estes passos para adicionar a app ao ecrã principal.', installIosSteps: ['No Safari, toca em Partilhar (o quadrado com a seta para cima).', 'Escolhe «Adicionar ao ecrã principal».', 'Toca em «Adicionar» e abre o diário pelo ícone novo.'], installAskOk: 'Já está', installAskCopy: 'Fazer uma cópia de segurança', saveFail: 'Não foi possível guardar: o armazenamento deste dispositivo está cheio ou bloqueado. Exporta uma cópia em Definições.', installTitle: 'Instalar no telemóvel', installText: 'Abre o diário com um toque. Para proteger os registos, guarda também uma cópia.', installBtn: 'Instalar a app', installIos: 'No iPhone ou iPad: abre no Safari, toca em Partilhar e escolhe «Adicionar ao ecrã principal».', installAndroid: 'No Android: abre o menu do browser (⋮) e escolhe «Adicionar ao ecrã principal» ou «Instalar app».', installDone: 'A app já está instalada neste dispositivo.' });
Object.assign(window.DiaryI18n.en, { installAskTitle: 'Keep the journal on your home screen', installAskLead: 'Open your journal with one tap. Keep a backup to protect your records too.', installAskIos: 'On iPhone, follow these steps to add the app to your Home Screen.', installIosSteps: ['In Safari, tap Share (the square with the arrow pointing up).', 'Choose “Add to Home Screen”.', 'Tap “Add” and open the journal from the new icon.'], installAskOk: 'Done', installAskCopy: 'Make a backup copy', saveFail: 'Could not save: this device\u2019s storage is full or blocked. Export a backup in Settings.', installTitle: 'Install on your phone', installText: 'Open your journal with one tap. Keep a backup to protect your records too.', installBtn: 'Install the app', installIos: 'On iPhone or iPad: open in Safari, tap Share and choose \u201cAdd to Home Screen\u201d.', installAndroid: 'On Android: open the browser menu (⋮) and choose \u201cAdd to Home screen\u201d or \u201cInstall app\u201d.', installDone: 'The app is already installed on this device.' });
Object.assign(window.DiaryI18n.es, { installAskTitle: 'Guarda el diario en la pantalla de inicio', installAskLead: 'Abre el diario con un toque. Guarda también una copia para proteger tus registros.', installAskIos: 'En el iPhone, sigue estos pasos para añadir la aplicación a la pantalla de inicio.', installIosSteps: ['En Safari, toca Compartir (el cuadrado con la flecha hacia arriba).', 'Elige «Añadir a pantalla de inicio».', 'Toca «Añadir» y abre el diario desde el icono nuevo.'], installAskOk: 'Hecho', installAskCopy: 'Hacer una copia de seguridad', saveFail: 'No se pudo guardar: el almacenamiento de este dispositivo está lleno o bloqueado. Exporta una copia en Ajustes.', installTitle: 'Instalar en el móvil', installText: 'Abre el diario con un toque. Guarda también una copia para proteger tus registros.', installBtn: 'Instalar la app', installIos: 'En iPhone o iPad: abre en Safari, toca Compartir y elige «Añadir a pantalla de inicio».', installAndroid: 'En Android: abre el menú del navegador (⋮) y elige «Añadir a pantalla de inicio» o «Instalar aplicación».', installDone: 'La app ya está instalada en este dispositivo.' });
Object.assign(window.DiaryI18n.fr, { installAskTitle: 'Gardez le journal sur l\u2019écran d\u2019accueil', installAskLead: 'Ouvrez le journal d’un geste. Pensez aussi à faire une sauvegarde pour protéger vos données.', installAskIos: 'Sur iPhone, suivez ces étapes pour ajouter l’application à l’écran d’accueil.', installIosSteps: ['Dans Safari, touchez Partager (le carré avec la flèche vers le haut).', 'Choisissez « Sur l\u2019écran d\u2019accueil ».', 'Touchez « Ajouter » et ouvrez le journal depuis la nouvelle icône.'], installAskOk: 'C\u2019est fait', installAskCopy: 'Faire une copie de sauvegarde', saveFail: 'Enregistrement impossible : le stockage de cet appareil est plein ou bloqué. Exportez une copie dans les Réglages.', installTitle: 'Installer sur le téléphone', installText: 'Ouvrez le journal d’un geste. Pensez aussi à faire une sauvegarde pour protéger vos données.', installBtn: 'Installer l\u2019app', installIos: 'Sur iPhone ou iPad : ouvrez dans Safari, touchez Partager puis « Sur l\u2019écran d\u2019accueil ».', installAndroid: 'Sur Android : ouvrez le menu du navigateur (⋮) puis « Ajouter à l\u2019écran d\u2019accueil » ou « Installer l\u2019application ».', installDone: 'L\u2019app est déjà installée sur cet appareil.' });

// Plano gratuito e Premium, e notas no relatório.
Object.assign(window.DiaryI18n.pt, { trialHead: n => `Experimenta ${n} dias grátis`, thenPerMonth: (m, y) => `Depois ${m} por mês, faturado uma vez por ano (${y}).`,
  premiumTitle: 'Com o Premium', freeTitle: 'No plano gratuito',
  subPoints: ['Todas as receitas, dos 6 aos 12+ meses', 'Plano guiado completo, de acordo com o perfil', 'Planear outras semanas com todas as receitas', 'Diário dos pais e livro do diário em PDF', 'Vários bebés'],
  freePoints: ['Registo das refeições e calendário', '100 fichas de alimentos com referências', 'Programa de alergénios', 'Todos os guias', 'Relatório para o pediatra', 'Diário do bebé, com fotos e voz', 'Receitas dos 6 meses, plano e compras desta semana e início do plano guiado', 'Cópia de segurança: exportar e importar'],
  reportReactionNotes: 'Incluir o texto das reações',
  reportNotesToggle: 'Incluir as notas do calendário e do diário do bebé', reportNotes: 'Notas', reportNotesNone: 'Ainda não há notas.' });
Object.assign(window.DiaryI18n.en, { trialHead: n => `Try ${n} days free`, thenPerMonth: (m, y) => `Then ${m} a month, billed once a year (${y}).`,
  premiumTitle: 'With Premium', freeTitle: 'On the free plan',
  subPoints: ['All recipes, from 6 to 12+ months', 'Full guided plan based on the profile', 'Plan other weeks using all recipes', "Parents' journal and the journal book as a PDF", 'Several babies'],
  freePoints: ['Meal log and calendar', '100 food profiles with references', 'Allergen programme', 'All guides', 'Report for the paediatrician', "Baby's journal, with photos and voice", '6-month recipes, this week’s plan and shopping list, and the start of the guided plan', 'Backup: export and import'],
  reportReactionNotes: 'Include reaction notes',
  reportNotesToggle: "Include notes from the calendar and the baby's journal", reportNotes: 'Notes', reportNotesNone: 'No notes yet.' });
Object.assign(window.DiaryI18n.es, { trialHead: n => `Prueba ${n} días gratis`, thenPerMonth: (m, y) => `Después ${m} al mes, con un solo pago al año (${y}).`,
  premiumTitle: 'Con Premium', freeTitle: 'En el plan gratuito',
  subPoints: ['Todas las recetas, de los 6 a los 12+ meses', 'Plan guiado completo según el perfil', 'Planificar otras semanas con todas las recetas', 'Diario de los padres y libro del diario en PDF', 'Varios bebés'],
  freePoints: ['Registro de las comidas y calendario', '100 fichas de alimentos con referencias', 'Programa de alérgenos', 'Todas las guías', 'Informe para el pediatra', 'Diario del bebé, con fotos y voz', 'Recetas de los 6 meses, menú y compra de esta semana e inicio del plan guiado', 'Copia de seguridad: exportar e importar'],
  reportReactionNotes: 'Incluir las notas de las reacciones',
  reportNotesToggle: 'Incluir las notas del calendario y del diario del bebé', reportNotes: 'Notas', reportNotesNone: 'Aún no hay notas.' });
Object.assign(window.DiaryI18n.fr, { trialHead: n => `Essayez ${n} jours gratuits`, thenPerMonth: (m, y) => `Ensuite ${m} par mois, facturé une fois par an (${y}).`,
  premiumTitle: 'Avec Premium', freeTitle: 'Avec la formule gratuite',
  subPoints: ['Toutes les recettes, de 6 à 12+ mois', 'Programme guidé complet selon le profil', 'Planifier les autres semaines avec toutes les recettes', 'Journal des parents et livre du journal en PDF', 'Plusieurs bébés'],
  freePoints: ['Suivi des repas et calendrier', '100 fiches sur les aliments avec leurs sources', 'Programme allergènes', 'Tous les guides', 'Bilan pour le pédiatre', 'Journal de bébé, avec photos et voix', 'Recettes dès 6 mois, menu et courses de cette semaine et début du programme guidé', 'Sauvegarde : exporter et importer'],
  reportReactionNotes: 'Inclure les notes sur les réactions',
  reportNotesToggle: 'Inclure les notes du calendrier et du journal de bébé', reportNotes: 'Notes', reportNotesNone: 'Pas encore de notes.' });

// Cópia de segurança completa.
Object.assign(window.DiaryI18n.pt, { exportBusy: 'A preparar a cópia…', exportFail: 'Não foi possível criar a cópia.', importMedia: n => n === 1 ? 'Cópia importada, com 1 foto ou gravação.' : `Cópia importada, com ${n} fotos e gravações.` });
Object.assign(window.DiaryI18n.en, { exportBusy: 'Preparing the backup…', exportFail: 'The backup could not be created.', importMedia: n => n === 1 ? 'Backup imported, with 1 photo or recording.' : `Backup imported, with ${n} photos and recordings.` });
Object.assign(window.DiaryI18n.es, { exportBusy: 'Preparando la copia…', exportFail: 'No se pudo crear la copia.', importMedia: n => n === 1 ? 'Copia importada, con 1 foto o grabación.' : `Copia importada, con ${n} fotos y grabaciones.` });
Object.assign(window.DiaryI18n.fr, { exportBusy: 'Préparation de la copie…', exportFail: "La copie n'a pas pu être créée.", importMedia: n => n === 1 ? 'Copie importée, avec 1 photo ou enregistrement.' : `Copie importée, avec ${n} photos et enregistrements.` });

// Sugestões da loja.
Object.assign(window.DiaryI18n.pt, { shopTitle: 'Na loja Petit Nuvem', shopSugNote: 'Sugestões da nossa loja. Não são precisas para usar a app.', notNow: 'Agora não', phaseTitle: { 6: 'Para as primeiras refeições', 7: 'Para os 7 e 8 meses', 9: 'Para quem já quer comer sozinho' }, shopServe: 'Na loja:' });
Object.assign(window.DiaryI18n.en, { shopTitle: 'In the Petit Nuvem shop', shopSugNote: 'Suggestions from our shop. You do not need them to use the app.', notNow: 'Not now', phaseTitle: { 6: 'For the first meals', 7: 'For 7 and 8 months', 9: 'For little ones who want to feed themselves' }, shopServe: 'In the shop:' });
Object.assign(window.DiaryI18n.es, { shopTitle: 'En la tienda Petit Nuvem', shopSugNote: 'Sugerencias de nuestra tienda. No hacen falta para usar la app.', notNow: 'Ahora no', phaseTitle: { 6: 'Para las primeras comidas', 7: 'Para los 7 y 8 meses', 9: 'Para quien ya quiere comer solo' }, shopServe: 'En la tienda:' });
Object.assign(window.DiaryI18n.fr, { shopTitle: 'Dans la boutique Petit Nuvem', shopSugNote: "Suggestions de notre boutique. Elles ne sont pas nécessaires pour utiliser l'app.", notNow: 'Pas maintenant', phaseTitle: { 6: 'Pour les premiers repas', 7: 'Pour 7 et 8 mois', 9: 'Pour ceux qui veulent manger seuls' }, shopServe: 'Dans la boutique :' });

// Preços: anual com preço de lançamento, mensal e renovação.
Object.assign(window.DiaryI18n.pt, { launchBadge: 'Preço de lançamento', perYearFirst: p => `${p} no primeiro ano`, equalsPerMonth: m => `Um só pagamento. Equivale a ${m} por mês.`,
  launchNote: n => `Preço normal: ${n} por ano.`, launchUntil: (d, n) => `Preço de lançamento até ${d}. Preço normal: ${n} por ano.`,
  renewAuto: 'A subscrição renova automaticamente no fim de cada período, ao preço em vigor, até a cancelares.',
  renewNone: 'Sem renovação automática: pagas uma vez e, quando o período acabar, decides se queres continuar.',
  subBuy: 'Subscrever', trialNote: n => `Começa com ${n} dias grátis.` });
Object.assign(window.DiaryI18n.en, { launchBadge: 'Launch price', perYearFirst: p => `${p} for the first year`, equalsPerMonth: m => `One payment. That works out at ${m} a month.`,
  launchNote: n => `Regular price: ${n} a year.`, launchUntil: (d, n) => `Launch price until ${d}. Regular price: ${n} a year.`,
  renewAuto: 'The subscription renews automatically at the end of each period, at the price then in force, until you cancel.',
  renewNone: 'No automatic renewal: you pay once and, when the period ends, you decide whether to continue.',
  subBuy: 'Subscribe', trialNote: n => `Starts with ${n} days free.` });
Object.assign(window.DiaryI18n.es, { launchBadge: 'Precio de lanzamiento', perYearFirst: p => `${p} el primer año`, equalsPerMonth: m => `Un solo pago. Equivale a ${m} al mes.`,
  launchNote: n => `Precio normal: ${n} al año.`, launchUntil: (d, n) => `Precio de lanzamiento hasta el ${d}. Precio normal: ${n} al año.`,
  renewAuto: 'La suscripción se renueva automáticamente al final de cada periodo, al precio vigente, hasta que la canceles.',
  renewNone: 'Sin renovación automática: pagas una vez y, cuando termine el periodo, decides si quieres continuar.',
  subBuy: 'Suscribirme', trialNote: n => `Empieza con ${n} días gratis.` });
Object.assign(window.DiaryI18n.fr, { launchBadge: 'Prix de lancement', perYearFirst: p => `${p} la première année`, equalsPerMonth: m => `Un seul paiement. Cela revient à ${m} par mois.`,
  launchNote: n => `Prix normal : ${n} par an.`, launchUntil: (d, n) => `Prix de lancement jusqu'au ${d}. Prix normal : ${n} par an.`,
  renewAuto: "L'abonnement se renouvelle automatiquement à la fin de chaque période, au prix en vigueur, jusqu'à votre résiliation.",
  renewNone: "Pas de renouvellement automatique : vous payez une fois et, à la fin de la période, vous décidez de continuer ou non.",
  subBuy: "S'abonner", trialNote: n => `Commence par ${n} jours gratuits.` });

// Conta (conta de cliente da loja).
Object.assign(window.DiaryI18n.pt, { accTitle: 'Conta', accLead: 'Entra com a tua conta da loja Petit Nuvem. Recebes um código por email, sem palavra-passe.',
  accSignIn: 'Entrar ou criar conta', accSignOut: 'Sair', accAs: e => `Sessão iniciada: ${e}`, accPremiumUntil: d => `Premium ativo até ${d}.`, accNoPremium: 'Esta conta ainda não tem o Premium.',
  accRefresh: 'Atualizar', accFail: 'Não foi possível iniciar sessão. Tenta de novo.', accChecked: 'Conta atualizada.', accOffline: 'Não foi possível confirmar a conta. Verifica a ligação.',
  accSignedIn: 'Sessão iniciada.', accPremiumOn: 'Sessão iniciada. O Premium está ativo.', accBuyHint: 'O Premium compra-se na loja Petit Nuvem. Depois, entra na app com o mesmo email da compra.', accHave: 'Já comprei: entrar' });
Object.assign(window.DiaryI18n.en, { accTitle: 'Account', accLead: 'Sign in with your Petit Nuvem shop account. You get a code by email, no password.',
  accSignIn: 'Sign in or create an account', accSignOut: 'Sign out', accAs: e => `Signed in: ${e}`, accPremiumUntil: d => `Premium active until ${d}.`, accNoPremium: 'This account does not have Premium yet.',
  accRefresh: 'Refresh', accFail: 'Could not sign in. Please try again.', accChecked: 'Account updated.', accOffline: 'Could not check the account. Check your connection.',
  accSignedIn: 'Signed in.', accPremiumOn: 'Signed in. Premium is active.', accBuyHint: 'Premium is bought in the Petit Nuvem shop. Then sign in to the app with the same email you used to buy.', accHave: 'Already bought: sign in' });
Object.assign(window.DiaryI18n.es, { accTitle: 'Cuenta', accLead: 'Entra con tu cuenta de la tienda Petit Nuvem. Recibes un código por correo, sin contraseña.',
  accSignIn: 'Entrar o crear cuenta', accSignOut: 'Salir', accAs: e => `Sesión iniciada: ${e}`, accPremiumUntil: d => `Premium activo hasta el ${d}.`, accNoPremium: 'Esta cuenta todavía no tiene Premium.',
  accRefresh: 'Actualizar', accFail: 'No se pudo iniciar sesión. Inténtalo de nuevo.', accChecked: 'Cuenta actualizada.', accOffline: 'No se pudo comprobar la cuenta. Revisa la conexión.',
  accSignedIn: 'Sesión iniciada.', accPremiumOn: 'Sesión iniciada. Premium está activo.', accBuyHint: 'Premium se compra en la tienda Petit Nuvem. Después, entra en la app con el mismo correo de la compra.', accHave: 'Ya lo compré: entrar' });
Object.assign(window.DiaryI18n.fr, { accTitle: 'Compte', accLead: 'Connectez-vous avec votre compte de la boutique Petit Nuvem. Vous recevez un code par e-mail, sans mot de passe.',
  accSignIn: 'Se connecter ou créer un compte', accSignOut: 'Se déconnecter', accAs: e => `Connecté : ${e}`, accPremiumUntil: d => `Premium actif jusqu'au ${d}.`, accNoPremium: "Ce compte n'a pas encore Premium.",
  accRefresh: 'Actualiser', accFail: 'Connexion impossible. Veuillez réessayer.', accChecked: 'Compte mis à jour.', accOffline: 'Impossible de vérifier le compte. Vérifiez la connexion.',
  accSignedIn: 'Connecté.', accPremiumOn: 'Connecté. Premium est actif.', accBuyHint: "Premium s'achète dans la boutique Petit Nuvem. Connectez-vous ensuite à l'app avec le même e-mail que pour l'achat.", accHave: "Déjà acheté : se connecter" });

// Premium anual em compra única, com preço de lançamento.
Object.assign(window.DiaryI18n.pt, { launchLine: p => `${p} (preço de lançamento)`, launchFrom: (d, n) => `A partir de ${d}, ${n}.`, launchLater: n => `Depois do lançamento, ${n}.`,
  oneYear: 'Um só pagamento por um ano de Premium.', subBuy: 'Comprar o Premium', renewNone: 'Sem renovação automática: pagas uma vez e, ao fim de um ano, decides se queres continuar.' });
Object.assign(window.DiaryI18n.en, { launchLine: p => `${p} (launch price)`, launchFrom: (d, n) => `From ${d}, ${n}.`, launchLater: n => `After the launch, ${n}.`,
  oneYear: 'One payment for one year of Premium.', subBuy: 'Buy Premium', renewNone: 'No automatic renewal: you pay once and, after a year, you decide whether to continue.' });
Object.assign(window.DiaryI18n.es, { launchLine: p => `${p} (precio de lanzamiento)`, launchFrom: (d, n) => `A partir del ${d}, ${n}.`, launchLater: n => `Después del lanzamiento, ${n}.`,
  oneYear: 'Un solo pago por un año de Premium.', subBuy: 'Comprar Premium', renewNone: 'Sin renovación automática: pagas una vez y, al cabo de un año, decides si quieres continuar.' });
Object.assign(window.DiaryI18n.fr, { launchLine: p => `${p} (prix de lancement)`, launchFrom: (d, n) => `À partir du ${d}, ${n}.`, launchLater: n => `Après le lancement, ${n}.`,
  oneYear: "Un seul paiement pour un an de Premium.", subBuy: 'Acheter Premium', renewNone: "Pas de renouvellement automatique : vous payez une fois et, au bout d'un an, vous décidez de continuer ou non." });

// Passo «Cria a tua conta», dicas por email e lembrete.
Object.assign(window.DiaryI18n.pt, { accStepTitle: 'Cria a tua conta', accStepLead: 'É a mesma conta da loja Petit Nuvem. Se quiseres, recebes por email dicas sobre a alimentação do bebé.',
  accSkip: 'Continuar sem conta', accLater: 'Agora não', newsLabel: 'Quero receber dicas e novidades da Petit Nuvem por email', newsNote: 'Opcional. Podes deixar de receber quando quiseres.',
  newsOn: 'Vais receber as dicas e novidades por email.', newsOff: 'Deixaste de receber os emails.', newsFail: 'Não foi possível guardar a tua escolha. Tenta mais tarde.',
  obPrivacy: 'Podes usar o diário sem conta. Tu decides se guardas uma cópia na conta.' });
Object.assign(window.DiaryI18n.en, { accStepTitle: 'Create your account', accStepLead: "It is the same account as the Petit Nuvem shop. If you like, you get tips about your baby's food by email.",
  accSkip: 'Continue without an account', accLater: 'Not now', newsLabel: 'I want to receive tips and news from Petit Nuvem by email', newsNote: 'Optional. You can stop receiving them whenever you like.',
  newsOn: 'You will receive tips and news by email.', newsOff: 'You will no longer receive the emails.', newsFail: 'Your choice could not be saved. Please try again later.',
  obPrivacy: 'You can use the journal without an account. You choose whether to save a copy to your account.' });
Object.assign(window.DiaryI18n.es, { accStepTitle: 'Crea tu cuenta', accStepLead: 'Es la misma cuenta de la tienda Petit Nuvem. Si quieres, recibes por correo consejos sobre la alimentación del bebé.',
  accSkip: 'Continuar sin cuenta', accLater: 'Ahora no', newsLabel: 'Quiero recibir consejos y novedades de Petit Nuvem por correo', newsNote: 'Opcional. Puedes dejar de recibirlos cuando quieras.',
  newsOn: 'Recibirás los consejos y novedades por correo.', newsOff: 'Has dejado de recibir los correos.', newsFail: 'No se pudo guardar tu elección. Inténtalo más tarde.',
  obPrivacy: 'Puedes usar el diario sin cuenta. Tú decides si guardas una copia en tu cuenta.' });
Object.assign(window.DiaryI18n.fr, { accStepTitle: 'Créez votre compte', accStepLead: "C'est le même compte que celui de la boutique Petit Nuvem. Si vous le souhaitez, vous recevez par e-mail des conseils sur l'alimentation de bébé.",
  accSkip: 'Continuer sans compte', accLater: 'Pas maintenant', newsLabel: 'Je souhaite recevoir les conseils et les nouveautés de Petit Nuvem par e-mail', newsNote: 'Facultatif. Vous pouvez vous désinscrire à tout moment.',
  newsOn: 'Vous recevrez les conseils et les nouveautés par e-mail.', newsOff: 'Vous ne recevrez plus les e-mails.', newsFail: "Votre choix n'a pas pu être enregistré. Réessayez plus tard.",
  obPrivacy: 'Vous pouvez utiliser le journal sans compte. Vous décidez si vous souhaitez en garder une copie dans votre compte.' });

// Lembrete e data da cópia de segurança.
Object.assign(window.DiaryI18n.pt, { backupTitle: 'Guarda uma cópia do diário', backupLead: 'Exporta o diário para levares também as fotos e as gravações. A cópia da conta não inclui estes ficheiros.',
  backupNow: 'Guardar agora', backupLater: 'Mais tarde', backupLast: d => 'Última exportação iniciada em ' + d + '.', backupNever: 'Ainda não guardaste nenhuma cópia.', backupDone: 'Cópia guardada.',
  backupReady: 'A cópia está pronta. Escolhe onde a queres guardar.', backupShare: 'Escolher onde guardar' });
Object.assign(window.DiaryI18n.en, { backupTitle: 'Save a copy of your journal', backupLead: 'Export your journal to include photos and recordings. Your account backup excludes these files.',
  backupNow: 'Save now', backupLater: 'Later', backupLast: d => 'Last export started on ' + d + '.', backupNever: 'You have not saved a backup yet.', backupDone: 'Backup saved.',
  backupReady: 'The backup is ready. Choose where to save it.', backupShare: 'Choose where to save' });
Object.assign(window.DiaryI18n.es, { backupTitle: 'Guarda una copia del diario', backupLead: 'Exporta el diario para incluir fotos y grabaciones. La copia de tu cuenta no incluye estos archivos.',
  backupNow: 'Guardar ahora', backupLater: 'Más tarde', backupLast: d => 'Última exportación iniciada el ' + d + '.', backupNever: 'Todavía no has guardado ninguna copia.', backupDone: 'Copia guardada.',
  backupReady: 'La copia está lista. Elige dónde quieres guardarla.', backupShare: 'Elegir dónde guardar' });
Object.assign(window.DiaryI18n.fr, { backupTitle: 'Gardez une copie du journal', backupLead: 'Exportez le journal pour inclure les photos et les enregistrements. La copie du compte ne contient pas ces fichiers.',
  backupNow: 'Enregistrer maintenant', backupLater: 'Plus tard', backupLast: d => 'Dernière exportation lancée le ' + d + '.', backupNever: "Vous n'avez pas encore enregistré de copie.", backupDone: 'Copie enregistrée.',
  backupReady: 'La copie est prête. Choisissez où l\'enregistrer.', backupShare: "Choisir où l'enregistrer" });

// A conversa PT e o percurso de texto local ES têm respostas próprias em nuvem.js.
window.DiaryI18n.es.nubeEs = {
  title:'Hablar con Nube', invite:'Un espacio gratis para desahogarte a tu ritmo.',
  card:n => 'Ver ficha de ' + n.toLowerCase(), send:'Enviar', prompt:'Escribe aquí…', help:'Necesito ayuda urgente',
  private:'Respuestas automáticas en este dispositivo. Nube no guarda ni envía tus palabras ni da consejos de salud.',
  dictate:'Dictar en español de España',
  choose:'¿Qué quieres consultar o anotar? El cuaderno y el diario se abren aparte. La conversación queda fuera.',
  organise:'¿Qué te vendría bien ahora? Puedes revisar todo antes de compartirlo.',
  actions:{
    book:'Cuaderno de Nube', summary:'Ver comidas de hoy', more:'Organizar el día', handoff:'Resumen para la familia',
    care:'Últimas 24 horas', dinner:'Cena en familia', recipes:'Ver recetas', plan:'Menú semanal', shop:'Lista de la compra',
    hide:'Ocultar el resumen', nap:'Revisar la siesta', draft:'Revisar la comida'
  },
  prompts:{
    summary:'¿Quieres consultar las comidas de ese día aquí? Solo verás los alimentos del perfil activo, sin notas ni reacciones.',
    book:'Puedes revisar, corregir o borrar los recuerdos en tu cuaderno. Esta conversación no se guarda allí.',
    handoff:'Elige qué comidas quieres incluir. Podrás revisar el resumen antes de compartirlo.',
    care:'Puedes elegir qué comidas y horas de sueño mostrar en este dispositivo.',
    dinner:'¿Buscamos una cena para todos? Puedes ajustar el tiempo y cuántos vais a cenar.',
    recipes:'Puedes buscar por edad, tiempo o ingredientes. ¿Abrimos las recetas?',
    plan:'¿Quieres ver el menú de esta semana y organizar las comidas?',
    shop:'¿Quieres consultar lo que te falta para el menú de la semana?'
  },
  draft:(meal,food) => 'Hoy · ' + meal + ' · ' + food + '. ¿Lo revisamos en el diario? Aún no he guardado nada.',
  nap:(start,end) => 'Siesta de hoy, de ' + start + ' a ' + end + '. Puedes corregir las horas antes de guardar.',
  day:y => y ? 'Comidas de ayer' : 'Comidas de hoy', yesterday:'Ver comidas de ayer', none:'No hay alimentos registrados para ese día.'
};
Object.assign(window.DiaryI18n.pt, {
  nvPlaceholder: 'Escreve o que me queres dizer', nvSend: 'Enviar', nvListen: 'Falar', nvStop: 'Parar', nvWrite: 'Prefiro escrever',
  nvCheck: 'Percebi isto. Está certo?', nvNext: 'Seguinte', nvSkip: 'Saltar', nvStart: 'Começar', nvSayYes: 'Diz «sim» para guardar, ou toca no botão.', nvTapAgain: 'Toca em mim quando quiseres falar.', nvJournalCheck: 'Escrevo isto no diário?', nvJournalSave: 'Guardar no diário', nvSave: n => n === 1 ? 'Guardar 1 alimento' : `Guardar ${n} alimentos`, nvRemove: f => `Tirar ${f}`,
  nvVoice: 'A nuvem responde em voz alta', nvVoiceSample: 'Olá, sou a nuvem. Estou aqui contigo.', nvVoicePick: n => `Voz: ${n} · experimentar outra`, nvBreath: 'Respirar um minuto com a nuvem', nvHint: 'Fala-me de ti, conta-me o que o bebé comeu, ou diz «escreve no diário…».', nvTry: ['Podes dizer-me: «Ao almoço comeu cenoura e gostou.»', 'Podes perguntar-me: «O que é que comeu hoje?»', 'Podes dizer-me: «O ovo correu bem.»', 'Podes dizer-me: «Afinal não foi cenoura, foi abóbora.»', 'Podes perguntar-me: «O que lhe dou hoje?»', 'Podes dizer-me: «Apaga o lanche.»'], nvTryDock: 'Toca em mim e diz, por exemplo: «Ao almoço comeu cenoura e gostou.»',
  nvOpenDay: 'Abrir o dia', nvUndo: 'Desfazer', nvCheckSave: 'Guardar a resposta', nvFixTitle: 'Corrigir o registo', nvFixSave: 'Corrigir', nvDelTitle: 'Apagar do diário', nvDelSave: n => n === 1 ? 'Apagar 1 registo' : `Apagar ${n} registos`, nvLikeTitle: 'Mudar se gostou', nvReadGuide: g => `Ler «${g}»`, nvCallSns: 'Ligar SNS 24', nvCall112: 'Ligar 112',
  nvMicDenied: 'O microfone está bloqueado. Podes permitir nas definições do telemóvel, ou escrever.',
  nvNoSpeech: 'Não ouvi nada. Toca em mim e tenta outra vez.', nvMicFail: 'Não consegui usar o microfone. Podes escrever.',
  nvPrivacy: 'O serviço de voz do dispositivo ou navegador pode processar a tua voz online. A app não guarda o áudio da conversa. A nuvem não dá conselhos de saúde.',
  nvNoMic: 'O ditado local está indisponível. Podes escrever. A Nuvem não dá conselhos de saúde.',
  // Modo IA (só em teste).
  nvAiTitle: 'Nuvem com IA (teste)', nvAiKey: 'Chave da API do Claude', nvAiSave: 'Guardar chave', nvAiRemove: 'Desligar a IA e apagar a chave', nvAiForget: 'Apagar a memória da nuvem',
  nvAiOn: 'A IA está ligada neste telemóvel: a nuvem responde com o Claude.', nvAiOff: 'A IA está desligada: a nuvem responde com as frases feitas. Cola uma chave da API do Claude para a ligar.',
  nvAiKeyBad: 'Essa chave não parece certa. Começa por sk-ant-.', nvAiSaved: 'IA ligada', nvAiRemoved: 'IA desligada', nvAiForgot: 'Memória apagada',
  nvAiPrivacy: 'Só para testes com dados fictícios. A chave fica guardada neste dispositivo e autentica os pedidos à Anthropic (Claude). Cada pedido pode gastar créditos da tua conta. A mensagem é enviada sem juntar dados do diário. Com a memória ligada, também podem ser enviadas notas e conversas anteriores.',
  nvAiFail: m => `Respondi sem IA: ${m}`, nvAiBadKey: 'a chave não é válida.', nvAiLimit: 'limite de pedidos ou conta sem crédito.', nvAiBusy: 'o Claude está ocupado, tenta daqui a pouco.',
  nvAiRefused: 'o pedido não foi aceite.', nvAiOffline: 'sem ligação à IA.',
  nvMemTitle: 'O que a nuvem sabe de mim', nvMemLead: 'Estas notas ficam guardadas neste dispositivo. Com a memória ligada, o modo de teste pode enviá-las à Anthropic. Toca no ✕ para esquecer uma nota.', nvMemProfile: 'O que é estável',
  nvMemNotes: 'Notas das conversas', nvMemEmpty: 'Ainda nada.', nvMemDel: 'Esquecer', nvMemClear: 'Esquecer tudo',
  nvTimesAvg: (n, sent, end) => `${n === 1 ? 'Última resposta' : `Média das últimas ${n} respostas`}: 1.ª frase ${sent}, fim ${end}.`
});

// «Hoje» numa só tela: títulos das folhas e dos botões.
Object.assign(window.DiaryI18n.pt, { forYou: 'Para ti hoje', calTitle: 'Calendário', moreTitle: 'Mais', dayOpen: 'Ver o dia' });
Object.assign(window.DiaryI18n.en, { forYou: 'For you today', calTitle: 'Calendar', moreTitle: 'More', dayOpen: 'See the day' });
Object.assign(window.DiaryI18n.es, { forYou: 'Para ti hoy', calTitle: 'Calendario', moreTitle: 'Más', dayOpen: 'Ver el día' });
Object.assign(window.DiaryI18n.fr, { forYou: "Pour vous aujourd'hui", calTitle: 'Calendrier', moreTitle: 'Plus', dayOpen: 'Voir la journée' });
Object.assign(window.DiaryI18n.pt, { calMonth: 'Ver o mês', calWeek: 'Ver a semana', nextWeek: 'Semana seguinte' });
Object.assign(window.DiaryI18n.en, { calMonth: 'See month', calWeek: 'See week', nextWeek: 'Next week' });
Object.assign(window.DiaryI18n.es, { calMonth: 'Ver el mes', calWeek: 'Ver la semana', nextWeek: 'Semana siguiente' });
Object.assign(window.DiaryI18n.fr, { calMonth: 'Voir le mois', calWeek: 'Voir la semaine', nextWeek: 'Semaine suivante' });
Object.assign(window.DiaryI18n.pt, { planMonths: n => n === 12 ? '1 ano' : n === 1 ? '1 mês' : `${n} meses`, planEach: (p, m) => `${p} · ${m} por mês`, planBest: 'Recomendado',
  subShop: 'Continuar para a loja', subShopHint: 'Na loja podes ver o preço antes de confirmar a compra.',
  onePay: 'Pagas uma vez, sem renovação automática.', planLaunchNote: s => `1 ano com preço de lançamento. ${s}` });
window.DiaryI18n.pt.renewNone = 'Sem renovação automática: pagas uma vez e, quando o período acabar, decides se queres continuar.';
Object.assign(window.DiaryI18n.en, { planMonths: n => n === 12 ? '1 year' : n === 1 ? '1 month' : `${n} months`, planEach: (p, m) => `${p} · ${m} a month`, planBest: 'Recommended',
  subShop: 'Continue to the shop', subShopHint: 'You can check the price in the shop before confirming your purchase.',
  onePay: 'You pay once, with no automatic renewal.', planLaunchNote: s => `1 year at the launch price. ${s}` });
window.DiaryI18n.en.renewNone = 'No automatic renewal: you pay once and, when the period ends, you decide whether to continue.';
Object.assign(window.DiaryI18n.es, { planMonths: n => n === 12 ? '1 año' : n === 1 ? '1 mes' : `${n} meses`, planEach: (p, m) => `${p} · ${m} al mes`, planBest: 'Recomendado',
  subShop: 'Ir a la tienda', subShopHint: 'En la tienda puedes consultar el precio antes de confirmar la compra.',
  onePay: 'Pagas una vez, sin renovación automática.', planLaunchNote: s => `1 año con precio de lanzamiento. ${s}` });
window.DiaryI18n.es.renewNone = 'Sin renovación automática: pagas una vez y, cuando termine el periodo, decides si quieres continuar.';
Object.assign(window.DiaryI18n.fr, { planMonths: n => n === 12 ? '1 an' : n === 1 ? '1 mois' : `${n} mois`, planEach: (p, m) => `${p} · ${m} par mois`, planBest: 'Recommandé',
  subShop: 'Continuer vers la boutique', subShopHint: 'Vous pouvez consulter le prix en boutique avant de confirmer votre achat.',
  onePay: 'Vous payez une fois, sans renouvellement automatique.', planLaunchNote: s => `1 an au prix de lancement. ${s}` });
window.DiaryI18n.fr.renewNone = "Pas de renouvellement automatique : vous payez une fois et, à la fin de la période, vous décidez de continuer ou non.";
window.DiaryI18n.pt.aboutArt = {"title":"Imagem e som","voice":"A voz da Nuvem foi criada com IA no Artlist.","sound":"«Cloud Drift», a música de fundo, foi criada com IA no Grok.","scope":"Peluche da Nuvem e animações","credit":"Created with Grok"};
window.DiaryI18n.en.aboutArt = {"title":"Artwork and sound","voice":"The cloud’s voice was generated with AI on Artlist.","sound":"The background music, “Cloud Drift”, was generated with AI on Grok.","scope":"Plush cloud character and animations","credit":"Created with Grok"};
window.DiaryI18n.es.aboutArt = {"title":"Imagen y sonido","voice":"La voz de la Nube se creó con IA en Artlist.","sound":"La música de fondo, «Cloud Drift», se creó con IA en Grok.","scope":"Peluche de la Nube y animaciones","credit":"Created with Grok"};
window.DiaryI18n.fr.aboutArt = {"title":"Images et son","voice":"La voix du Nuage a été créée avec l’IA d’Artlist.","sound":"La musique de fond, « Cloud Drift », a été créée avec l’IA de Grok.","scope":"Nuage en peluche et animations","credit":"Created with Grok"};
Object.assign(window.DiaryI18n.pt, { buyDoneTitle: 'Obrigada! O Premium está ativo', buyDoneText: 'Já tens todas as receitas, o plano guiado completo, o plano da semana, o diário dos pais e vários bebés.', buyDoneBtn: 'Começar',
  buyBackTitle: 'Já fizeste a compra?', buyBackText: 'Para ativar o Premium, entra na app com o mesmo email que usaste na loja.', buyBackLater: 'Agora não' });
Object.assign(window.DiaryI18n.en, { buyDoneTitle: 'Thank you! Premium is active', buyDoneText: 'You now have all the recipes, the full guided plan, the week plan, the parents’ diary and several babies.', buyDoneBtn: 'Get started',
  buyBackTitle: 'Have you made the purchase?', buyBackText: 'To activate Premium, sign in to the app with the same email you used in the shop.', buyBackLater: 'Not now' });
Object.assign(window.DiaryI18n.es, { buyDoneTitle: '¡Gracias! Premium está activo', buyDoneText: 'Ya tienes todas las recetas, el plan guiado completo, el plan de la semana, el diario de los padres y varios bebés.', buyDoneBtn: 'Empezar',
  buyBackTitle: '¿Ya has hecho la compra?', buyBackText: 'Para activar Premium, entra en la app con el mismo email que usaste en la tienda.', buyBackLater: 'Ahora no' });
Object.assign(window.DiaryI18n.fr, { buyDoneTitle: 'Merci ! Premium est actif', buyDoneText: 'Vous avez maintenant toutes les recettes, le plan guidé complet, le plan de la semaine, le journal des parents et plusieurs bébés.', buyDoneBtn: 'Commencer',
  buyBackTitle: 'Avez-vous fait l’achat ?', buyBackText: 'Pour activer Premium, connectez-vous à l’app avec le même email que celui utilisé dans la boutique.', buyBackLater: 'Pas maintenant' });
Object.assign(window.DiaryI18n.pt, { nvNameTitle: 'Dar um nome à nuvem', nvNameText: 'Como queres chamar à tua nuvem? Também podes dizer-lhe «chama-te…».', nvNameLabel: 'Nome da nuvem', nvNameHint: 'Por exemplo: Algodão', nvNameSave: 'Guardar o nome' });
window.DiaryI18n.pt.nvCutHint = 'Podes interromper-me: toca em mim e fala, ou toca no balão para eu me calar.';
Object.assign(window.DiaryI18n.pt, { inviteTitle: 'Convidar uma amiga', inviteLead: 'Conheces outra mãe nesta fase? Partilha a app com ela.', inviteBtn: 'Convidar uma amiga',
  inviteMsg: 'Estou a usar a Petit Nuvem na introdução alimentar do meu bebé: diz como servir cada alimento por idade, tem receitas e uma nuvem que faz companhia nos dias cansativos. É grátis 💛',
  inviteWhats: 'Enviar por WhatsApp', inviteCopy: 'Copiar a mensagem', inviteCopied: 'Mensagem copiada.' });
Object.assign(window.DiaryI18n.en, { inviteTitle: 'Invite a friend', inviteLead: 'Know another parent at this stage? Share the app with them.', inviteBtn: 'Invite a friend',
  inviteMsg: 'I’m using Petit Nuvem for my baby’s first foods: it shows how to serve each food by age and has recipes. It’s free 💛',
  inviteWhats: 'Send on WhatsApp', inviteCopy: 'Copy the message', inviteCopied: 'Message copied.' });
Object.assign(window.DiaryI18n.es, { inviteTitle: 'Invitar a una amiga', inviteLead: '¿Conoces a otra madre en esta etapa? Comparte la app con ella.', inviteBtn: 'Invitar a una amiga',
  inviteMsg: 'Estoy usando Petit Nuvem en la alimentación complementaria de mi bebé: explica cómo servir cada alimento por edad y tiene recetas. Es gratis 💛',
  inviteWhats: 'Enviar por WhatsApp', inviteCopy: 'Copiar el mensaje', inviteCopied: 'Mensaje copiado.' });
Object.assign(window.DiaryI18n.fr, { inviteTitle: 'Inviter une amie', inviteLead: 'Vous connaissez un autre parent à cette étape ? Partagez l’app.', inviteBtn: 'Inviter une amie',
  inviteMsg: 'J’utilise Petit Nuvem pour la diversification de mon bébé : elle montre comment servir chaque aliment selon l’âge et propose des recettes. C’est gratuit 💛',
  inviteWhats: 'Envoyer sur WhatsApp', inviteCopy: 'Copier le message', inviteCopied: 'Message copié.' });
Object.assign(window.DiaryI18n.pt, { storyShare: 'Partilhar nas stories', storyMarco: 'Novo marco', storyKicker: 'Já provou', storyLine: n => n === 1 ? 'primeiro alimento!' : 'alimentos diferentes',
  storyInvite: h => `Partilha nas stories e identifica ${h}: adoramos ver as descobertas do teu bebé 💛`, storyText: h => `As descobertas do meu bebé com a Petit Nuvem 💛 ${h}`,
  storySaved: 'Imagem guardada. Abre o Instagram e publica-a nas stories.' });
Object.assign(window.DiaryI18n.en, { storyShare: 'Share to stories', storyMarco: 'New milestone', storyKicker: 'Has tried', storyLine: n => n === 1 ? 'first food!' : 'different foods',
  storyInvite: h => `Share it to your stories and tag ${h}: we love seeing your baby’s discoveries 💛`, storyText: h => `My baby’s discoveries with Petit Nuvem 💛 ${h}`,
  storySaved: 'Image saved. Open Instagram and post it to your stories.' });
Object.assign(window.DiaryI18n.es, { storyShare: 'Compartir en stories', storyMarco: 'Nuevo hito', storyKicker: 'Ya ha probado', storyLine: n => n === 1 ? '¡primer alimento!' : 'alimentos distintos',
  storyInvite: h => `Compártelo en tus stories y etiqueta a ${h}: nos encanta ver los descubrimientos de tu bebé 💛`, storyText: h => `Los descubrimientos de mi bebé con Petit Nuvem 💛 ${h}`,
  storySaved: 'Imagen guardada. Abre Instagram y publícala en tus stories.' });
Object.assign(window.DiaryI18n.fr, { storyShare: 'Partager en story', storyMarco: 'Nouvelle étape', storyKicker: 'A déjà goûté', storyLine: n => n === 1 ? 'premier aliment !' : 'aliments différents',
  storyInvite: h => `Partagez-la en story et identifiez ${h} : nous adorons voir les découvertes de votre bébé 💛`, storyText: h => `Les découvertes de mon bébé avec Petit Nuvem 💛 ${h}`,
  storySaved: 'Image enregistrée. Ouvrez Instagram et publiez-la en story.' });
Object.assign(window.DiaryI18n.pt, { weekKicker: 'Resumo da semana', weekTitle: 'A semana do bebé', weekOf: n => `A semana de ${n}`, weekSee: 'Ver a semana', weekLast: 'Ver os últimos 7 dias',
  weekTease: n => n === 0 ? 'Uma semana a repetir o que já conhece. Vem ver o resumo.' : n === 1 ? 'Esta semana houve 1 alimento novo. Vem ver o resumo.' : `Esta semana houve ${n} alimentos novos. Vem ver o resumo.`,
  weekNew: n => n === 1 ? 'alimento novo' : 'alimentos novos', weekNewTitle: 'Provou pela primeira vez', weekFav: 'O preferido da semana', weekAllergens: 'Alergénios introduzidos', weekMarcos: 'Marcos',
  weekStoryLine: n => n === 1 ? 'alimento novo' : 'alimentos novos', weekStoryFav: f => `Preferido da semana: ${f.toLowerCase()}`,
  weekRepeat: 'Esta semana foi de repetir o que já conhece, e isso também é aprender. Para a semana há mais.',
  weekPhrases: ['Mais uma semana de descobertas. Tu fizeste isto acontecer 💛', 'Cada alimento novo foi um bocadinho de coragem, dele e tua.', 'Nem todas as refeições correram bem, e está tudo bem. O que conta é continuar.', 'Uma semana de cada vez. Estás a fazer um trabalho bonito.', 'Olha para tudo o que provaram juntos esta semana. Podes ter orgulho.'] });
Object.assign(window.DiaryI18n.en, { weekKicker: 'Weekly summary', weekTitle: 'Baby’s week', weekOf: n => `${n}’s week`, weekSee: 'See the week', weekLast: 'See the last 7 days',
  weekTease: n => n === 0 ? 'A week of familiar foods. Come and see the summary.' : n === 1 ? 'There was 1 new food this week. Come and see the summary.' : `There were ${n} new foods this week. Come and see the summary.`,
  weekNew: n => n === 1 ? 'new food' : 'new foods', weekNewTitle: 'Tried for the first time', weekFav: 'Favourite of the week', weekAllergens: 'Allergens introduced', weekMarcos: 'Milestones',
  weekStoryLine: n => n === 1 ? 'new food' : 'new foods', weekStoryFav: f => `Favourite this week: ${f.toLowerCase()}`,
  weekRepeat: 'This week was about familiar foods, and that is learning too. More next week.',
  weekPhrases: ['Another week of discoveries. You made it happen 💛', 'Every new food took a little courage, theirs and yours.', 'Not every meal went well, and that is fine. What matters is carrying on.', 'One week at a time. You are doing a lovely job.', 'Look at everything you tried together this week. Be proud.'] });
Object.assign(window.DiaryI18n.es, { weekKicker: 'Resumen semanal', weekTitle: 'La semana del bebé', weekOf: n => `La semana de ${n}`, weekSee: 'Ver la semana', weekLast: 'Ver los últimos 7 días',
  weekTease: n => n === 0 ? 'Una semana repitiendo lo que ya conoce. Ven a ver el resumen.' : n === 1 ? 'Esta semana hubo 1 alimento nuevo. Ven a ver el resumen.' : `Esta semana hubo ${n} alimentos nuevos. Ven a ver el resumen.`,
  weekNew: n => n === 1 ? 'alimento nuevo' : 'alimentos nuevos', weekNewTitle: 'Probó por primera vez', weekFav: 'El favorito de la semana', weekAllergens: 'Alérgenos introducidos', weekMarcos: 'Hitos',
  weekStoryLine: n => n === 1 ? 'alimento nuevo' : 'alimentos nuevos', weekStoryFav: f => `Favorito de la semana: ${f.toLowerCase()}`,
  weekRepeat: 'Esta semana fue de repetir lo que ya conoce, y eso también es aprender. La próxima habrá más.',
  weekPhrases: ['Otra semana de descubrimientos. Tú lo has hecho posible 💛', 'Cada alimento nuevo fue un poco de valentía, suya y tuya.', 'No todas las comidas salieron bien, y no pasa nada. Lo que cuenta es seguir.', 'Una semana cada vez. Estás haciendo un trabajo precioso.', 'Mira todo lo que habéis probado juntos esta semana. Puedes estar orgullosa.'] });
Object.assign(window.DiaryI18n.fr, { weekKicker: 'Résumé de la semaine', weekTitle: 'La semaine de bébé', weekOf: n => `La semaine de ${n}`, weekSee: 'Voir la semaine', weekLast: 'Voir les 7 derniers jours',
  weekTease: n => n === 0 ? 'Une semaine d’aliments déjà connus. Venez voir le résumé.' : n === 1 ? 'Cette semaine, 1 nouvel aliment. Venez voir le résumé.' : `Cette semaine, ${n} nouveaux aliments. Venez voir le résumé.`,
  weekNew: n => n === 1 ? 'nouvel aliment' : 'nouveaux aliments', weekNewTitle: 'Goûté pour la première fois', weekFav: 'Le préféré de la semaine', weekAllergens: 'Allergènes introduits', weekMarcos: 'Étapes',
  weekStoryLine: n => n === 1 ? 'nouvel aliment' : 'nouveaux aliments', weekStoryFav: f => `Préféré de la semaine : ${f.toLowerCase()}`,
  weekRepeat: 'Cette semaine, on a répété les aliments connus, et c’est aussi apprendre. La semaine prochaine, il y en aura d’autres.',
  weekPhrases: ['Encore une semaine de découvertes. C’est grâce à vous 💛', 'Chaque nouvel aliment a demandé un peu de courage, le sien et le vôtre.', 'Tous les repas ne se sont pas bien passés, et ce n’est pas grave. L’important, c’est de continuer.', 'Une semaine à la fois. Vous faites un très beau travail.', 'Regardez tout ce que vous avez goûté ensemble cette semaine. Soyez fière.'] });
// 08/12 (pixel-utm): aviso de consentimento para a medição dos anúncios (pixel da Meta).
Object.assign(window.DiaryI18n.pt, {"consentTitle": "Medir os anúncios", "consentText": "Se aceitares, usamos o pixel da Meta e guardamos a origem da visita neste dispositivo por 30 dias. Podemos associá-la à tua conta. O conteúdo do diário fica de fora.", "consentMore": "Saber mais", "consentYes": "Aceitar", "consentNo": "Recusar", "consentLabel": "Autorizo a medição dos anúncios", "consentOn": "Medição dos anúncios ligada", "consentOff": "Medição dos anúncios desligada"});
Object.assign(window.DiaryI18n.en, {"consentTitle": "Ad measurement", "consentText": "With your permission, we use the Meta pixel and keep campaign details here for 30 days. We may link them to your account. Journal content is excluded.", "consentMore": "Learn more", "consentYes": "Accept", "consentNo": "Decline", "consentLabel": "I allow ad measurement", "consentOn": "Ad measurement on", "consentOff": "Ad measurement off"});
Object.assign(window.DiaryI18n.es, {"consentTitle": "Medir los anuncios", "consentText": "Si aceptas, usamos el píxel de Meta y guardamos el origen de la visita aquí 30 días. Podemos vincularlo a tu cuenta. El contenido del diario queda fuera.", "consentMore": "Saber más", "consentYes": "Aceptar", "consentNo": "Rechazar", "consentLabel": "Autorizo la medición de los anuncios", "consentOn": "Medición de los anuncios activada", "consentOff": "Medición de los anuncios desactivada"});
Object.assign(window.DiaryI18n.fr, {"consentTitle": "Mesure des publicités", "consentText": "Avec votre accord, nous utilisons le pixel Meta et gardons ici les données de campagne 30 jours. Nous pouvons les lier à votre compte. Le contenu du journal est exclu.", "consentMore": "En savoir plus", "consentYes": "Accepter", "consentNo": "Refuser", "consentLabel": "J’autorise la mesure des publicités", "consentOn": "Mesure des publicités activée", "consentOff": "Mesure des publicités désactivée"});
// 08/12 (diario-na-conta): cópia do diário na conta, para o recuperar noutro telemóvel.
Object.assign(window.DiaryI18n.pt, {
  accStepLead: 'Guarda o diário na tua conta e não o perdes se mudares de telemóvel. É a mesma conta da loja Petit Nuvem. Se quiseres, recebes por email dicas sobre a alimentação do bebé.',
  accLead: 'Entra com a tua conta da loja Petit Nuvem para guardar o diário e o recuperares noutro telemóvel. Recebes um código por email, sem palavra-passe.',
  obPrivacy: 'Podes usar o diário sem conta. Tu decides se guardas uma cópia na conta.',
  syncLabel: 'Guardar uma cópia do diário na conta', syncNote: 'Cópia opcional na conta da loja, sem fotos, gravações ou Caderno da Nuvem.',
  syncLast: d => `Última cópia na conta: ${d}. As fotos e as gravações ficam só neste telemóvel.`,
  syncBig: 'O diário ficou grande demais para a conta. Continua a guardar cópias de segurança nos Ficheiros ou na nuvem.',
  syncSaved: 'Diário guardado na conta.', syncDeleted: 'O conteúdo da cópia foi removido. Fica uma marca técnica na conta.', syncNo: 'Está bem. Podes ligar a cópia nas Definições quando quiseres.',
  syncRestored: n => `Diário recuperado: ${n} ${n === 1 ? 'registo' : 'registos'}.`,
  syncFoundTitle: 'Recuperar o diário?', syncFoundLead: (d, n) => `A tua conta tem um diário guardado a ${d}, com ${n} ${n === 1 ? 'registo' : 'registos'}.`, syncFoundBtn: 'Recuperar o diário',
  syncWhichTitle: 'Que diário queres usar?', syncWhichLead: (d, n, h) => `A conta tem um diário guardado noutro telemóvel a ${d}, com ${n} ${n === 1 ? 'registo' : 'registos'}. Este telemóvel tem ${h}.`,
  syncUseAccount: 'Usar o da conta', syncKeepHere: 'Manter o deste telemóvel',
  syncWhichFine: 'O diário que não escolheres será substituído. Podes exportar os dois antes de decidir. O ficheiro da conta é um JSON sem palavra-passe.',
  syncAskTitle: 'Guardar o diário na conta?', syncAskLead: 'Fica uma cópia do diário na tua conta da loja Petit Nuvem. Se mudares de telemóvel, entras com a conta e o diário volta.',
  syncAskFine: 'Inclui os perfis, alimentos, reações, notas, planos, textos dos diários do bebé e dos pais e progresso nas ilhas. As fotos, a voz e o Caderno ficam de fora. Podes parar os envios e pedir a eliminação da cópia nas Definições.',
  syncAskYes: 'Sim, guardar na conta',
  syncCardTitle: 'Guarda o diário na tua conta', syncCardLead: 'Cria conta para não perderes o diário se mudares de telemóvel. É a conta da loja Petit Nuvem, sem palavra-passe.',
  syncBackupBtn: 'Guardar na minha conta' });
Object.assign(window.DiaryI18n.en, {
  accStepLead: "Save your journal to your account so you do not lose it if you change phone. It is the same account as the Petit Nuvem shop. If you like, you get tips about your baby's food by email.",
  accLead: 'Sign in with your Petit Nuvem shop account to save your journal and get it back on another phone. You get a code by email, no password.',
  obPrivacy: 'You can use the journal without an account. You choose whether to save a copy to your account.',
  syncLabel: 'Save a copy of the journal to my account', syncNote: 'Optional shop account backup without photos, recordings or the cloud’s notebook.',
  syncLast: d => `Last copy in your account: ${d}. Photos and recordings stay on this phone only.`,
  syncBig: 'The journal is now too big for the account. Keep saving backups to Files or to the cloud.',
  syncSaved: 'Journal saved to your account.', syncDeleted: 'The backup contents were removed. A technical marker remains in the account.', syncNo: 'OK. You can turn the copy on in Settings whenever you like.',
  syncRestored: n => `Journal restored: ${n} ${n === 1 ? 'entry' : 'entries'}.`,
  syncFoundTitle: 'Restore your journal?', syncFoundLead: (d, n) => `Your account has a journal saved on ${d}, with ${n} ${n === 1 ? 'entry' : 'entries'}.`, syncFoundBtn: 'Restore the journal',
  syncWhichTitle: 'Which journal do you want to use?', syncWhichLead: (d, n, h) => `Your account has a journal saved on another phone on ${d}, with ${n} ${n === 1 ? 'entry' : 'entries'}. This phone has ${h}.`,
  syncUseAccount: 'Use the one in my account', syncKeepHere: "Keep this phone's",
  syncWhichFine: 'The other journal will be replaced. You can export both first. The account file is a JSON file without password protection.',
  syncAskTitle: 'Save your journal to your account?', syncAskLead: 'A copy of the journal is kept in your Petit Nuvem shop account. If you change phone, sign in and the journal comes back.',
  syncAskFine: 'Includes profiles, foods, reactions, notes, plans, baby and parent journal text and island progress. Photos, audio and the cloud’s notebook stay out. Stop uploads and request deletion in Settings.',
  syncAskYes: 'Yes, save to my account',
  syncCardTitle: 'Save your journal to your account', syncCardLead: 'Create an account so you do not lose your journal if you change phone. It is the Petit Nuvem shop account, no password.',
  syncBackupBtn: 'Save to my account' });
Object.assign(window.DiaryI18n.es, {
  accStepLead: 'Guarda el diario en tu cuenta y no lo pierdes si cambias de móvil. Es la misma cuenta de la tienda Petit Nuvem. Si quieres, recibes por correo consejos sobre la alimentación del bebé.',
  accLead: 'Entra con tu cuenta de la tienda Petit Nuvem para guardar el diario y recuperarlo en otro móvil. Recibes un código por correo, sin contraseña.',
  obPrivacy: 'Puedes usar el diario sin cuenta. Tú decides si guardas una copia en tu cuenta.',
  syncLabel: 'Guardar una copia del diario en la cuenta', syncNote: 'Copia opcional en tu cuenta de la tienda, sin fotos, grabaciones ni el cuaderno de la nube.',
  syncLast: d => `Última copia en la cuenta: ${d}. Las fotos y las grabaciones se quedan solo en este móvil.`,
  syncBig: 'El diario es ya demasiado grande para la cuenta. Sigue guardando copias de seguridad en Archivos o en la nube.',
  syncSaved: 'Diario guardado en la cuenta.', syncDeleted: 'Se ha eliminado el contenido de la copia. Queda una marca técnica en la cuenta.', syncNo: 'Vale. Puedes activar la copia en Ajustes cuando quieras.',
  syncRestored: n => `Diario recuperado: ${n} ${n === 1 ? 'registro' : 'registros'}.`,
  syncFoundTitle: '¿Recuperar el diario?', syncFoundLead: (d, n) => `Tu cuenta tiene un diario guardado el ${d}, con ${n} ${n === 1 ? 'registro' : 'registros'}.`, syncFoundBtn: 'Recuperar el diario',
  syncWhichTitle: '¿Qué diario quieres usar?', syncWhichLead: (d, n, h) => `La cuenta tiene un diario guardado en otro móvil el ${d}, con ${n} ${n === 1 ? 'registro' : 'registros'}. Este móvil tiene ${h}.`,
  syncUseAccount: 'Usar el de la cuenta', syncKeepHere: 'Mantener el de este móvil',
  syncWhichFine: 'Se sustituirá el diario que no elijas. Puedes exportar ambos antes de decidir. La copia de la cuenta es un archivo JSON sin contraseña.',
  syncAskTitle: '¿Guardar el diario en la cuenta?', syncAskLead: 'Queda una copia del diario en tu cuenta de la tienda Petit Nuvem. Si cambias de móvil, entras con la cuenta y el diario vuelve.',
  syncAskFine: 'Incluye perfiles, alimentos, reacciones, notas, planes, textos de los diarios del bebé y de los padres y avances en las islas. No incluye fotos, voz ni el cuaderno de la nube. Puedes parar los envíos y solicitar el borrado en Ajustes.',
  syncAskYes: 'Sí, guardar en la cuenta',
  syncCardTitle: 'Guarda el diario en tu cuenta', syncCardLead: 'Crea una cuenta para no perder el diario si cambias de móvil. Es la cuenta de la tienda Petit Nuvem, sin contraseña.',
  syncBackupBtn: 'Guardar en mi cuenta' });
Object.assign(window.DiaryI18n.fr, {
  accStepLead: "Gardez le journal dans votre compte pour ne pas le perdre si vous changez de téléphone. C'est le même compte que celui de la boutique Petit Nuvem. Si vous le souhaitez, vous recevez par e-mail des conseils sur l'alimentation de bébé.",
  accLead: 'Connectez-vous avec votre compte de la boutique Petit Nuvem pour garder le journal et le retrouver sur un autre téléphone. Vous recevez un code par e-mail, sans mot de passe.',
  obPrivacy: 'Vous pouvez utiliser le journal sans compte. Vous décidez si vous souhaitez en garder une copie dans votre compte.',
  syncLabel: 'Garder une copie du journal dans mon compte', syncNote: 'Copie facultative sur votre compte boutique, sans photos, enregistrements ni carnet du nuage.',
  syncLast: d => `Dernière copie dans le compte : ${d}. Les photos et les enregistrements restent sur ce téléphone.`,
  syncBig: 'Le journal est devenu trop volumineux pour le compte. Continuez à faire des copies de sauvegarde dans Fichiers ou dans le cloud.',
  syncSaved: 'Journal enregistré dans votre compte.', syncDeleted: 'Le contenu de la copie a été supprimé. Un marqueur technique reste dans le compte.', syncNo: "D'accord. Vous pouvez activer la copie dans Réglages quand vous voulez.",
  syncRestored: n => `Journal récupéré : ${n} ${n === 1 ? 'note' : 'notes'}.`,
  syncFoundTitle: 'Récupérer le journal ?', syncFoundLead: (d, n) => `Votre compte contient un journal enregistré le ${d}, avec ${n} ${n === 1 ? 'note' : 'notes'}.`, syncFoundBtn: 'Récupérer le journal',
  syncWhichTitle: 'Quel journal voulez-vous utiliser ?', syncWhichLead: (d, n, h) => `Votre compte contient un journal enregistré sur un autre téléphone le ${d}, avec ${n} ${n === 1 ? 'note' : 'notes'}. Ce téléphone en a ${h}.`,
  syncUseAccount: 'Utiliser celui du compte', syncKeepHere: 'Garder celui de ce téléphone',
  syncWhichFine: 'Le journal non choisi sera remplacé. Vous pouvez d’abord exporter les deux. Le fichier du compte est un JSON sans mot de passe.',
  syncAskTitle: 'Garder le journal dans votre compte ?', syncAskLead: 'Une copie du journal est gardée dans votre compte de la boutique Petit Nuvem. Si vous changez de téléphone, connectez-vous et le journal revient.',
  syncAskFine: 'La copie comprend les profils, aliments, réactions, notes, menus, textes des journaux du bébé et des parents et progrès sur les îles. Photos, voix et carnet du nuage sont exclus. Vous pouvez arrêter les envois et demander la suppression dans les réglages.',
  syncAskYes: 'Oui, garder dans mon compte',
  syncCardTitle: 'Gardez le journal dans votre compte', syncCardLead: 'Créez un compte pour ne pas perdre le journal si vous changez de téléphone. C’est le compte de la boutique Petit Nuvem, sans mot de passe.',
  syncBackupBtn: 'Garder dans mon compte' });

// A ilha da nuvem: a horta cresce com os grupos de alimentos que o bebé prova; as estrelas e os marcos enchem o céu.
Object.assign(window.DiaryI18n.pt, { isleTitle: 'A ilha da nuvem', isleOf: n => `A ilha de ${n}`,
  isleLead: (g, n) => `Cada grupo de alimentos que o bebé prova faz nascer uma coisa na horta, e cada alimento novo acende uma estrela. O que nasce, fica.`,
  isleSum: (g, n) => `${g === 1 ? '1 coisa' : g + ' coisas'} na horta · ${n === 1 ? '1 estrela' : n + ' estrelas'}`,
  isleTap: 'Toca numa coisa da ilha para ver o que é.', isleNew: n => n === 1 ? 'Nasceu uma coisa nova na ilha.' : `Nasceram ${n} coisas novas na ilha.`,
  isleTried: n => n === 1 ? '1 alimento provado' : `${n} alimentos provados`, isleAt: n => `Chegou aos ${n} alimentos.`,
  isleNext: (n, l) => `Aos ${n} alimentos ${l.length > 1 ? 'chegam' : 'chega'} ${l.join(' e ')}. Sem pressa.`,
  isleNuvemLabel: 'A nuvem', isleEmpty: 'A ilha cresce com cada alimento novo.', isleNuvem: 'Mora aqui e cuida da Horta e do Pomar.',
  isleSince: d => `O primeiro foi a ${d}.`, sheetMore: 'Mostrar mais', sheetLess: 'Mostrar menos',
  isleA: { casinha: 'uma casinha', baloico: 'um baloiço', moinho: 'um moinho', 'balao-ar': 'um balão de ar quente', balao: 'um balão', passarinho: 'um passarinho',
    'arco-iris': 'um arco-íris', papagaio: 'um papagaio de papel', 'estrela-cadente': 'uma estrela cadente' },
  isleGroups: { cenoura: 'Cenoura', abobora: 'Abóbora', 'batata-doce': 'Batatas e raízes', brocolos: 'Brócolos e couves', courgette: 'Curgete e outros legumes',
    ervilhas: 'Ervilhas e leguminosas', tomate: 'Tomate e pimento', espinafres: 'Espinafres e ervas', maca: 'Maçã', pera: 'Pera', banana: 'Banana', abacate: 'Abacate',
    morango: 'Morango e frutos vermelhos', laranja: 'Citrinos e tropicais', pessego: 'Pêssego e fruta de caroço', melancia: 'Melancia e melão', pao: 'Pão',
    espiga: 'Aveia, massa e cereais', arroz: 'Arroz e milho', ovo: 'Ovo', peixe: 'Peixe e marisco', frango: 'Frango e carne', iogurte: 'Iogurte e lacticínios',
    azeite: 'Azeite e outros sabores' } });
Object.assign(window.DiaryI18n.en, { isleTitle: 'The cloud’s island', isleOf: n => `${n}’s island`,
  isleLead: (g, n) => 'Every food group your baby tries grows something in the garden, and every new food lights a star. What grows, stays.',
  isleSum: (g, n) => `${g === 1 ? '1 thing' : g + ' things'} in the garden · ${n === 1 ? '1 star' : n + ' stars'}`,
  isleTap: 'Tap something on the island to see what it is.', isleNew: n => n === 1 ? 'Something new grew on the island.' : `${n} new things grew on the island.`,
  isleTried: n => n === 1 ? '1 food tried' : `${n} foods tried`, isleAt: n => `Arrived at ${n} foods.`,
  isleNext: (n, l) => `At ${n} foods, ${l.join(' and ')} ${l.length > 1 ? 'arrive' : 'arrives'}. No rush.`,
  isleNuvemLabel: 'The cloud', isleEmpty: 'The island grows with every new food.', isleNuvem: 'She lives here and looks after the garden and the orchard.',
  isleSince: d => `The first one was on ${d}.`, sheetMore: 'Show more', sheetLess: 'Show less',
  isleA: { casinha: 'a little house', baloico: 'a swing', moinho: 'a windmill', 'balao-ar': 'a hot-air balloon', balao: 'a balloon', passarinho: 'a little bird',
    'arco-iris': 'a rainbow', papagaio: 'a kite', 'estrela-cadente': 'a shooting star' },
  isleGroups: { cenoura: 'Carrot', abobora: 'Pumpkin', 'batata-doce': 'Potatoes & roots', brocolos: 'Broccoli & cabbages', courgette: 'Courgette & other veg',
    ervilhas: 'Peas & pulses', tomate: 'Tomato & pepper', espinafres: 'Spinach & herbs', maca: 'Apple', pera: 'Pear', banana: 'Banana', abacate: 'Avocado',
    morango: 'Strawberry & berries', laranja: 'Citrus & tropical fruit', pessego: 'Peach & stone fruit', melancia: 'Watermelon & melon', pao: 'Bread',
    espiga: 'Oats, pasta & grains', arroz: 'Rice & corn', ovo: 'Egg', peixe: 'Fish & seafood', frango: 'Chicken & meat', iogurte: 'Yogurt & dairy',
    azeite: 'Olive oil & other flavours' } });
Object.assign(window.DiaryI18n.es, { isleTitle: 'La isla de la nube', isleOf: n => `La isla de ${n}`,
  isleLead: (g, n) => 'Cada grupo de alimentos que prueba el bebé hace crecer algo en el huerto, y cada alimento nuevo enciende una estrella. Lo que crece, se queda.',
  isleSum: (g, n) => `${g === 1 ? '1 cosa' : g + ' cosas'} en el huerto · ${n === 1 ? '1 estrella' : n + ' estrellas'}`,
  isleTap: 'Toca algo de la isla para ver qué es.', isleNew: n => n === 1 ? 'Ha crecido algo nuevo en la isla.' : `Han crecido ${n} cosas nuevas en la isla.`,
  isleTried: n => n === 1 ? '1 alimento probado' : `${n} alimentos probados`, isleAt: n => `Llegó a los ${n} alimentos.`,
  isleNext: (n, l) => `A los ${n} alimentos ${l.length > 1 ? 'llegan' : 'llega'} ${l.join(' y ')}. Sin prisa.`,
  isleNuvemLabel: 'La nube', isleEmpty: 'La isla crece con cada alimento nuevo.', isleNuvem: 'Vive aquí y cuida del huerto y de los frutales.',
  isleSince: d => `El primero fue el ${d}.`, sheetMore: 'Mostrar más', sheetLess: 'Mostrar menos',
  isleA: { casinha: 'una casita', baloico: 'un columpio', moinho: 'un molino', 'balao-ar': 'un globo aerostático', balao: 'un globo', passarinho: 'un pajarito',
    'arco-iris': 'un arcoíris', papagaio: 'una cometa', 'estrela-cadente': 'una estrella fugaz' },
  isleGroups: { cenoura: 'Zanahoria', abobora: 'Calabaza', 'batata-doce': 'Patatas y raíces', brocolos: 'Brócoli y coles', courgette: 'Calabacín y otras verduras',
    ervilhas: 'Guisantes y legumbres', tomate: 'Tomate y pimiento', espinafres: 'Espinacas y hierbas', maca: 'Manzana', pera: 'Pera', banana: 'Plátano', abacate: 'Aguacate',
    morango: 'Fresa y frutos rojos', laranja: 'Cítricos y tropicales', pessego: 'Melocotón y fruta de hueso', melancia: 'Sandía y melón', pao: 'Pan',
    espiga: 'Avena, pasta y cereales', arroz: 'Arroz y maíz', ovo: 'Huevo', peixe: 'Pescado y marisco', frango: 'Pollo y carne', iogurte: 'Yogur y lácteos',
    azeite: 'Aceite y otros sabores' } });
Object.assign(window.DiaryI18n.fr, { isleTitle: 'L’île du nuage', isleOf: n => `L’île de ${n}`,
  isleLead: (g, n) => 'Chaque groupe d’aliments que bébé goûte fait pousser quelque chose dans le potager, et chaque nouvel aliment allume une étoile. Ce qui pousse reste.',
  isleSum: (g, n) => `${g === 1 ? '1 chose' : g + ' choses'} au potager · ${n === 1 ? '1 étoile' : n + ' étoiles'}`,
  isleTap: 'Touchez quelque chose sur l’île pour voir ce que c’est.', isleNew: n => n === 1 ? 'Quelque chose de nouveau a poussé sur l’île.' : `${n} nouvelles choses ont poussé sur l’île.`,
  isleTried: n => n === 1 ? '1 aliment goûté' : `${n} aliments goûtés`, isleAt: n => `Arrivé à ${n} aliments.`,
  isleNext: (n, l) => `À ${n} aliments, ${l.length > 1 ? 'arrivent' : 'arrive'} ${l.join(' et ')}. Rien ne presse.`,
  isleNuvemLabel: 'Le nuage', isleEmpty: 'L’île grandit avec chaque nouvel aliment.', isleNuvem: 'Il habite ici et prend soin du potager et du verger.',
  isleSince: d => `Le premier, le ${d}.`, sheetMore: 'Afficher plus', sheetLess: 'Afficher moins',
  isleA: { casinha: 'une maisonnette', baloico: 'une balançoire', moinho: 'un moulin', 'balao-ar': 'une montgolfière', balao: 'un ballon', passarinho: 'un petit oiseau',
    'arco-iris': 'un arc-en-ciel', papagaio: 'un cerf-volant', 'estrela-cadente': 'une étoile filante' },
  isleGroups: { cenoura: 'Carotte', abobora: 'Potiron', 'batata-doce': 'Pommes de terre et racines', brocolos: 'Brocoli et choux', courgette: 'Courgette et autres légumes',
    ervilhas: 'Petits pois et légumineuses', tomate: 'Tomate et poivron', espinafres: 'Épinards et herbes', maca: 'Pomme', pera: 'Poire', banana: 'Banane', abacate: 'Avocat',
    morango: 'Fraise et fruits rouges', laranja: 'Agrumes et fruits exotiques', pessego: 'Pêche et fruits à noyau', melancia: 'Pastèque et melon', pao: 'Pain',
    espiga: 'Avoine, pâtes et céréales', arroz: 'Riz et maïs', ovo: 'Œuf', peixe: 'Poisson et fruits de mer', frango: 'Poulet et viande', iogurte: 'Yaourt et laitages',
    azeite: 'Huile d’olive et autres saveurs' } });

// Decorar a ilha: a caixa dos enfeites ganhos, o nome da ilha e o menu de cada coisa.
Object.assign(window.DiaryI18n.pt, { decoPill: 'Decorar', decoTitle: 'Decorar a ilha', decoPillNew: 'Decorar a ilha: há enfeites novos', decoName: 'Nome da ilha',
  decoBox: 'A caixa dos enfeites', decoDone: 'Feito', decoUndo: 'Desfazer', decoReset: 'Repor', decoHint: 'Toca num enfeite para o pôr. Arrasta para mudar de sítio.',
  decoResetAsk: 'Pôr a ilha como estava ao início? Os enfeites voltam para a caixa, cada coisa volta ao seu sítio e o nome volta a ser o do bebé.',
  decoFlip: 'Virar', decoBigger: 'Maior', decoSmaller: 'Menor', decoStore: 'Guardar na caixa', decoHome: 'Voltar ao sítio', decoKeep: 'Fica sempre na ilha. Arrasta para a mudar de sítio.',
  decoColor: 'Cor', decoTints: ['Natural', 'Lilás', 'Pêssego', 'Manteiga'], decoLeft: n => `${n} na caixa`, decoAllOut: 'Tudo na ilha', decoAllOutLong: 'Já está tudo na ilha. Toca num para o guardar na caixa.',
  decoFull: 'Já não há um sítio livre para este. Muda alguma coisa de sítio primeiro.',
  decoNames: { flores: 'Flores', cesto: 'Cesto', regador: 'Regador', joaninha: 'Joaninha', borboleta: 'Borboleta', coelhinho: 'Coelhinho', presente: 'Presente',
    'nuvem-chuva': 'Nuvem de chuva', balao: 'Balão', passarinho: 'Passarinho', estrela: 'Estrela', papagaio: 'Papagaio' },
  decoLock: { foods: n => `${n} alimentos`, days: n => `${n} dias`, streak: n => `${n} dias seguidos`, refusals: n => `${n} recusas` },
  decoLockLong: { foods: (k, n) => `${k}: chega aos ${n} alimentos.`, days: (k, n) => `${k}: chega quando houver registos em ${n} dias.`,
    streak: (k, n) => `${k}: chega com registos em ${n} dias seguidos.`, refusals: (k, n) => `${k}: chega depois de ${n} recusas. Até as nuvens choram.` },
  decoBad: { ground: 'Aqui não dá. Escolhe a relva, a horta ou o caminho.', sky: 'Este fica no céu, por cima da ilha.', air: 'Aqui não dá. Leva-o um pouco mais para cima.',
    tree: 'Este fica numa árvore. Leva-o até um ramo.', water: 'O peixe fica no lago.' } });
Object.assign(window.DiaryI18n.en, { decoPill: 'Decorate', decoTitle: 'Decorate the island', decoPillNew: 'Decorate the island: new decorations', decoName: 'Island name',
  decoBox: 'Decorations box', decoDone: 'Done', decoUndo: 'Undo', decoReset: 'Reset', decoHint: 'Tap a decoration to place it. Drag to move it.',
  decoResetAsk: 'Put the island back as it was? Decorations go back to the box, everything returns to its place and the name goes back to your baby’s.',
  decoFlip: 'Flip', decoBigger: 'Bigger', decoSmaller: 'Smaller', decoStore: 'Put back in the box', decoHome: 'Back to its place', decoKeep: 'It always stays on the island. Drag it to move it.',
  decoColor: 'Colour', decoTints: ['Natural', 'Lilac', 'Peach', 'Butter'], decoLeft: n => `${n} in the box`, decoAllOut: 'All on the island', decoAllOutLong: 'They are all on the island. Tap one to put it back in the box.',
  decoFull: 'There is no free spot for this one. Move something first.',
  decoNames: { flores: 'Flowers', cesto: 'Basket', regador: 'Watering can', joaninha: 'Ladybird', borboleta: 'Butterfly', coelhinho: 'Bunny', presente: 'Gift',
    'nuvem-chuva': 'Rain cloud', balao: 'Balloon', passarinho: 'Little bird', estrela: 'Star', papagaio: 'Kite' },
  decoLock: { foods: n => `${n} foods`, days: n => `${n} days`, streak: n => `${n} days in a row`, refusals: n => `${n} refusals` },
  decoLockLong: { foods: (k, n) => `${k}: arrives at ${n} foods.`, days: (k, n) => `${k}: arrives when there are records on ${n} days.`,
    streak: (k, n) => `${k}: arrives with records on ${n} days in a row.`, refusals: (k, n) => `${k}: arrives after ${n} refusals. Even clouds cry.` },
  decoBad: { ground: 'Not here. Choose the grass, the garden or the path.', sky: 'This one goes in the sky, above the island.', air: 'Not here. Take it a little higher.',
    tree: 'This one goes in a tree. Take it to a branch.', water: 'The fish stays in the pond.' } });
Object.assign(window.DiaryI18n.es, { decoPill: 'Decorar', decoTitle: 'Decorar la isla', decoPillNew: 'Decorar la isla: hay adornos nuevos', decoName: 'Nombre de la isla',
  decoBox: 'La caja de adornos', decoDone: 'Listo', decoUndo: 'Deshacer', decoReset: 'Restablecer', decoHint: 'Toca un adorno para ponerlo. Arrastra para moverlo.',
  decoResetAsk: '¿Dejar la isla como al principio? Los adornos vuelven a la caja, cada cosa vuelve a su sitio y el nombre vuelve a ser el del bebé.',
  decoFlip: 'Girar', decoBigger: 'Más grande', decoSmaller: 'Más pequeño', decoStore: 'Guardar en la caja', decoHome: 'Volver a su sitio', decoKeep: 'Siempre se queda en la isla. Arrástralo para moverlo.',
  decoColor: 'Color', decoTints: ['Natural', 'Lila', 'Melocotón', 'Mantequilla'], decoLeft: n => `${n} en la caja`, decoAllOut: 'Todo en la isla', decoAllOutLong: 'Ya está todo en la isla. Toca uno para guardarlo en la caja.',
  decoFull: 'Ya no hay un sitio libre para este. Mueve algo primero.',
  decoNames: { flores: 'Flores', cesto: 'Cesta', regador: 'Regadera', joaninha: 'Mariquita', borboleta: 'Mariposa', coelhinho: 'Conejito', presente: 'Regalo',
    'nuvem-chuva': 'Nube de lluvia', balao: 'Globo', passarinho: 'Pajarito', estrela: 'Estrella', papagaio: 'Cometa' },
  decoLock: { foods: n => `${n} alimentos`, days: n => `${n} días`, streak: n => `${n} días seguidos`, refusals: n => `${n} rechazos` },
  decoLockLong: { foods: (k, n) => `${k}: llega a los ${n} alimentos.`, days: (k, n) => `${k}: llega cuando haya registros en ${n} días.`,
    streak: (k, n) => `${k}: llega con registros en ${n} días seguidos.`, refusals: (k, n) => `${k}: llega después de ${n} rechazos. Hasta las nubes lloran.` },
  decoBad: { ground: 'Aquí no. Elige la hierba, el huerto o el camino.', sky: 'Este va en el cielo, encima de la isla.', air: 'Aquí no. Súbelo un poco más.',
    tree: 'Este va en un árbol. Llévalo a una rama.', water: 'El pez se queda en el lago.' } });
Object.assign(window.DiaryI18n.fr, { decoPill: 'Décorer', decoTitle: 'Décorer l’île', decoPillNew: 'Décorer l’île : nouvelles décorations', decoName: 'Nom de l’île',
  decoBox: 'La boîte à décorations', decoDone: 'Terminé', decoUndo: 'Annuler', decoReset: 'Réinitialiser', decoHint: 'Touchez une décoration pour la poser. Glissez pour la déplacer.',
  decoResetAsk: 'Remettre l’île comme au début ? Les décorations retournent dans la boîte, chaque chose reprend sa place et le nom redevient celui de bébé.',
  decoFlip: 'Retourner', decoBigger: 'Plus grand', decoSmaller: 'Plus petit', decoStore: 'Ranger dans la boîte', decoHome: 'Remettre à sa place', decoKeep: 'Reste toujours sur l’île. Glissez pour la déplacer.',
  decoColor: 'Couleur', decoTints: ['Naturel', 'Lilas', 'Pêche', 'Beurre'], decoLeft: n => `${n} dans la boîte`, decoAllOut: 'Tout sur l’île', decoAllOutLong: 'Tout est déjà sur l’île. Touchez-en une pour la ranger.',
  decoFull: 'Plus de place libre pour celle-ci. Déplacez d’abord quelque chose.',
  decoNames: { flores: 'Fleurs', cesto: 'Panier', regador: 'Arrosoir', joaninha: 'Coccinelle', borboleta: 'Papillon', coelhinho: 'Lapin', presente: 'Cadeau',
    'nuvem-chuva': 'Nuage de pluie', balao: 'Ballon', passarinho: 'Petit oiseau', estrela: 'Étoile', papagaio: 'Cerf-volant' },
  decoLock: { foods: n => `${n} aliments`, days: n => `${n} jours`, streak: n => `${n} jours d’affilée`, refusals: n => `${n} refus` },
  decoLockLong: { foods: (k, n) => `${k} : arrive à ${n} aliments.`, days: (k, n) => `${k} : arrive avec des notes sur ${n} jours.`,
    streak: (k, n) => `${k} : arrive avec des notes ${n} jours d’affilée.`, refusals: (k, n) => `${k} : arrive après ${n} refus. Même les nuages pleurent.` },
  decoBad: { ground: 'Pas ici. Choisissez l’herbe, le potager ou le chemin.', sky: 'Celle-ci va dans le ciel, au-dessus de l’île.', air: 'Pas ici. Montez-la un peu.',
    tree: 'Celui-ci va dans un arbre. Amenez-le sur une branche.', water: 'Le poisson reste dans la mare.' } });

// Zonas da ilha (protótipo): a horta (escolher os alimentos) e a casinha (o diário).
Object.assign(window.DiaryI18n.pt, { zoneBack: 'Ilha', hortaTitle: 'A horta', hortaHint: 'Toca numa planta para escolher os alimentos.', hortaFarm: 'Mais alimentos',
  hortaAll: 'Todos os alimentos', hortaMore: 'Mais opções', hortaSeedName: g => `${g} (semente)`, hortaOther: '+ Outro grupo', hortaGo: 'Ir à horta',
  hortaSeedLong: 'Ainda é uma semente: nasce na ilha com o primeiro alimento deste grupo.', hortaBasket: s => `No cesto: ${s}`,
  hortaSave: (n, meal) => `Guardar no ${meal.toLowerCase()}` + (n ? ` (${n})` : ''), casaTitle: 'A casinha', casaPages: 'Ver todas as páginas', casaShelf: 'Os teus dias' });
Object.assign(window.DiaryI18n.en, { zoneBack: 'Island', hortaTitle: 'The garden', hortaHint: 'Tap a plant to choose the foods.', hortaFarm: 'More foods',
  hortaAll: 'All foods', hortaMore: 'More options', hortaSeedName: g => `${g} (seed)`, hortaOther: '+ Another group', hortaGo: 'Go to the garden',
  hortaSeedLong: 'Still a seed: it grows on the island with the first food from this group.', hortaBasket: s => `In the basket: ${s}`,
  hortaSave: (n, meal) => `Save to ${meal.toLowerCase()}` + (n ? ` (${n})` : ''), casaTitle: 'The little house', casaPages: 'See all pages', casaShelf: 'Your days' });
Object.assign(window.DiaryI18n.es, { zoneBack: 'Isla', hortaTitle: 'El huerto', hortaHint: 'Toca una planta para elegir los alimentos.', hortaFarm: 'Más alimentos',
  hortaAll: 'Todos los alimentos', hortaMore: 'Más opciones', hortaSeedName: g => `${g} (semilla)`, hortaOther: '+ Otro grupo', hortaGo: 'Ir al huerto',
  hortaSeedLong: 'Aún es una semilla: nace en la isla con el primer alimento de este grupo.', hortaBasket: s => `En la cesta: ${s}`,
  hortaSave: (n, meal) => `Guardar: ${meal.toLowerCase()}` + (n ? ` (${n})` : ''), casaTitle: 'La casita', casaPages: 'Ver todas las páginas', casaShelf: 'Tus días' });
Object.assign(window.DiaryI18n.fr, { zoneBack: 'Île', hortaTitle: 'Le potager', hortaHint: 'Touchez une plante pour choisir les aliments.', hortaFarm: 'Autres aliments',
  hortaAll: 'Tous les aliments', hortaMore: 'Plus d’options', hortaSeedName: g => `${g} (graine)`, hortaOther: '+ Autre groupe', hortaGo: 'Aller au potager',
  hortaSeedLong: 'Encore une graine : elle pousse sur l’île avec le premier aliment de ce groupe.', hortaBasket: s => `Dans le panier : ${s}`,
  hortaSave: (n, meal) => `Enregistrer au ${meal.toLowerCase()}` + (n ? ` (${n})` : ''), casaTitle: 'La maisonnette', casaPages: 'Voir toutes les pages', casaShelf: 'Vos journées' });

// O mundo grande: as placas de madeira das tabuletas do mapa e o monte (desabafar, com a pedra atirada ao lago, que não se guarda).
Object.assign(window.DiaryI18n.pt, { signs: { horta: ['Horta', 'adicionar alimentos'], casa: ['Casinha', 'memórias e diário'], monte: ['Monte', 'desabafar'], pomar: ['Pomar', 'dos sabores'],
    cozinha: ['Cozinha', 'receitas'], arvore: ['Árvore dos marcos', 'os marcos do bebé'], mercado: ['Mercadinho', 'sugestões da loja'] },
  monteTitle: 'O monte', monteLead: 'Senta-te aqui um bocadinho. Podes escrever o que te pesa e deixá-lo ir.', monteTalk: 'Falar com a nuvem',
  stoneTitle: 'Atirar uma pedra ao lago', stonePlaceholder: 'Escreve o que te pesa…', stoneGo: 'Deixar ir', stoneFine: 'Não fica guardado em lado nenhum.',
  stoneGone: 'Foi-se. O lago fica com ela.', stoneHelp: 'Isso é mesmo pesado e não tens de o carregar sozinha. Liga já a alguém que te possa ajudar.',
  helpSns: 'Ligar SNS 24', help112: 'Ligar 112' });
Object.assign(window.DiaryI18n.en, { signs: { horta: ['Garden', 'add foods'], casa: ['Little house', 'memories and diary'], monte: ['Hill', 'let it out'], pomar: ['Orchard', 'of flavours'],
    cozinha: ['Kitchen', 'recipes'], arvore: ['Milestone tree', 'baby’s milestones'], mercado: ['Little market', 'shop ideas'] },
  monteTitle: 'The hill', monteLead: 'Sit here for a little while. You can write what weighs on you and let it go.', monteTalk: 'Talk to the cloud',
  stoneTitle: 'Throw a stone into the lake', stonePlaceholder: 'Write what weighs on you…', stoneGo: 'Let it go', stoneFine: 'It isn’t saved anywhere.',
  stoneGone: 'Gone. The lake keeps it.', stoneHelp: 'That sounds really heavy, and you don’t have to carry it alone. Please call someone who can help right now.',
  helpSns: 'Call SNS 24 (Portugal)', help112: 'Call 112' });
Object.assign(window.DiaryI18n.es, { signs: { horta: ['Huerto', 'añadir alimentos'], casa: ['Casita', 'recuerdos y diario'], monte: ['Colina', 'desahogarse'], pomar: ['Frutales', 'de los sabores'],
    cozinha: ['Cocina', 'recetas'], arvore: ['Árbol de los hitos', 'los hitos del bebé'], mercado: ['Mercadillo', 'ideas de la tienda'] },
  monteTitle: 'La colina', monteLead: 'Siéntate aquí un ratito. Puedes escribir lo que te pesa y dejarlo ir.', monteTalk: 'Hablar con la nube',
  stoneTitle: 'Tirar una piedra al lago', stonePlaceholder: 'Escribe lo que te pesa…', stoneGo: 'Dejar ir', stoneFine: 'No se guarda en ningún sitio.',
  stoneGone: 'Se fue. El lago se la queda.', stoneHelp: 'Eso es muy pesado y no tienes que cargarlo sola. Llama ahora a alguien que pueda ayudarte.',
  helpSns: 'Llamar al SNS 24 (Portugal)', help112: 'Llamar al 112' });
Object.assign(window.DiaryI18n.fr, { signs: { horta: ['Potager', 'ajouter des aliments'], casa: ['Maisonnette', 'souvenirs et journal'], monte: ['Colline', 'se confier'], pomar: ['Verger', 'des saveurs'],
    cozinha: ['Cuisine', 'recettes'], arvore: ['Arbre des étapes', 'les étapes de bébé'], mercado: ['Petit marché', 'idées de la boutique'] },
  monteTitle: 'La colline', monteLead: 'Asseyez-vous ici un moment. Vous pouvez écrire ce qui vous pèse et le laisser partir.', monteTalk: 'Parler au nuage',
  stoneTitle: 'Jeter une pierre dans le lac', stonePlaceholder: 'Écrivez ce qui vous pèse…', stoneGo: 'Laisser partir', stoneFine: 'Rien n’est enregistré nulle part.',
  stoneGone: 'C’est parti. Le lac la garde.', stoneHelp: 'Cela semble vraiment lourd, et vous n’avez pas à le porter seule. Appelez tout de suite quelqu’un qui peut vous aider.',
  helpSns: 'Appeler le SNS 24 (Portugal)', help112: 'Appeler le 112' });
// Música de fundo (o «♪» do topo do «Hoje» e o interruptor das Definições).
Object.assign(window.DiaryI18n.pt, { musicTitle: 'Música de fundo', musicLabel: 'Tocar música calma enquanto a app está aberta',
  musicNote: 'Baixa sozinha quando a nuvem fala e cala-se enquanto o microfone ouve. Fica desligada até a ligares.' });
Object.assign(window.DiaryI18n.en, { musicTitle: 'Background music', musicLabel: 'Play calm music while the app is open',
  musicNote: 'It turns itself down for voices and goes quiet while the microphone is listening. It stays off until you turn it on.' });
Object.assign(window.DiaryI18n.es, { musicTitle: 'Música de fondo', musicLabel: 'Poner música tranquila mientras la app está abierta',
  musicNote: 'Baja sola cuando hay una voz y se calla mientras el micrófono escucha. Está apagada hasta que la enciendas.' });
Object.assign(window.DiaryI18n.fr, { musicTitle: 'Musique de fond', musicLabel: 'Jouer une musique douce quand l’app est ouverte',
  musicNote: 'Elle baisse toute seule pour les voix et se tait quand le micro écoute. Elle reste coupée tant que vous ne l’activez pas.' });
// A cozinha, a árvore dos marcos e o mercadinho. O Pomar dos Sabores tem os seus textos em garden.
Object.assign(window.DiaryI18n.pt, { cozinhaTitle: 'A cozinha', cozinhaLead: 'Receitas para esta fase', cozinhaAll: 'Ver todas as receitas',
  arvoreTitle: 'A árvore dos marcos', arvoreAt: m => `${m} alimentos`, arvoreSoon: (m, k) => k === 1 ? `Falta 1 alimento para chegar aos ${m}.` : `Faltam ${k} alimentos para chegar aos ${m}.`,
  arvoreProgress: 'Ver o progresso', mercadoTitle: 'O mercadinho', mercadoNone: 'Por agora não há sugestões para mostrar aqui.' });
Object.assign(window.DiaryI18n.en, { cozinhaTitle: 'The kitchen', cozinhaLead: 'Recipes for this stage', cozinhaAll: 'See all recipes',
  arvoreTitle: 'The milestone tree', arvoreAt: m => `${m} foods`, arvoreSoon: (m, k) => k === 1 ? `1 more food to reach ${m}.` : `${k} more foods to reach ${m}.`,
  arvoreProgress: 'See progress', mercadoTitle: 'The little market', mercadoNone: 'No suggestions to show here for now.' });
Object.assign(window.DiaryI18n.es, { cozinhaTitle: 'La cocina', cozinhaLead: 'Recetas para esta etapa', cozinhaAll: 'Ver todas las recetas',
  arvoreTitle: 'El árbol de los hitos', arvoreAt: m => `${m} alimentos`, arvoreSoon: (m, k) => k === 1 ? `Falta 1 alimento para llegar a ${m}.` : `Faltan ${k} alimentos para llegar a ${m}.`,
  arvoreProgress: 'Ver el progreso', mercadoTitle: 'El mercadillo', mercadoNone: 'Por ahora no hay sugerencias para mostrar aquí.' });
Object.assign(window.DiaryI18n.fr, { cozinhaTitle: 'La cuisine', cozinhaLead: 'Recettes pour cette étape', cozinhaAll: 'Voir toutes les recettes',
  arvoreTitle: 'L’arbre des étapes', arvoreAt: m => `${m} aliments`, arvoreSoon: (m, k) => k === 1 ? `Encore 1 aliment pour arriver à ${m}.` : `Encore ${k} aliments pour arriver à ${m}.`,
  arvoreProgress: 'Voir les progrès', mercadoTitle: 'Le petit marché', mercadoNone: 'Pas de suggestions à montrer ici pour l’instant.' });
// O caderno da nuvem (só em português, como a nuvem): o que ela guarda da mãe, para ver, corrigir e esquecer.
Object.assign(window.DiaryI18n.pt, {
  nvCdTitle: 'O caderno da nuvem', nvCdSettings: 'A nuvem', nvCdLead: 'Vê, corrige ou apaga o que a nuvem guarda de ti.',
  nvCdRemember: 'A nuvem pode lembrar-se de mim', nvCdRememberOn: 'Lembra-se de como estavas e dos dias em que falaram, para perguntar por ti.',
  nvCdRememberOff: 'Não guarda nada de novo e não fala do que se passou noutros dias.',
  nvCdName: 'O meu nome', nvCdNameIs: n => `Chamas-me ${n}.`, nvCdNameNone: 'Ainda não me deste um nome.',
  nvCdMoods: 'Como andaste', nvCdMoodsNone: 'Ainda não me contaste como andas.', nvCdTalkedDay: 'Falámos um bocadinho.',
  nvCdFoods: 'O que o bebé recusou', nvCdFoodsNote: 'Fica no diário do bebé. Aqui só escolhes se eu falo disso.', nvCdFoodsNone: 'Nada de que me lembre.',
  nvCdDays: 'Desde quando falamos', nvCdMet: d => `Conhecemo-nos a ${d}.`, nvCdTalked: n => n === 1 ? 'Falámos 1 dia no último mês.' : `Falámos ${n} dias no último mês.`,
  nvCdStreak: n => `${n} dias seguidos.`, nvCdDaysNone: 'Ainda estamos a conhecer-nos.',
  nvCdNotes: 'As minhas notas (teste com IA)', nvCdNotesNote: 'O que guardei das conversas com IA.',
  nvCdToday: 'Hoje', nvCdYesterday: 'Ontem', nvCdFix: 'Corrigir', nvCdForget: 'Esquecer', nvCdSave: 'Guardar',
  nvCdAll: 'Esquecer tudo', nvCdAllAsk: 'Apagar as memórias pessoais e as preferências familiares de todos os bebés? Os diários ficam como estão.', nvCdAllYes: 'Sim, esquecer tudo',
  nvCdPrivacy: 'O Caderno fica fora da cópia da conta. No teste de IA, com a memória ligada, podem ser enviadas notas e conversas à Anthropic. Esquecer uma recusa mantém a refeição no diário.'
});

// Cópia e privacidade. As permissões e os ficheiros locais não viajam com a conta.
Object.assign(window.DiaryI18n.pt, {
  copyDetails: 'A conta não inclui fotos nem gravações. Ao recuperar, a memória da Nuvem fica desligada e o histórico de teste é limpo. O Caderno local mantém-se.',
  copyAndSync: ' e manter cópias na conta', copyLocalOnly: 'Recuperar só neste dispositivo', copyRemoteFile: 'Exportar o da conta',
  copyAttachments: 'Há fotos ou gravações neste dispositivo sem entrada correspondente na conta. Protege-as com uma exportação antes de mudar de diário. O atual foi mantido.',
  copyRetry: 'Tentar novamente', copySaving: 'A atualizar a cópia…', copyWaiting: 'Há alterações por confirmar na conta.',
  copyRecheck: 'A cópia precisa de ser verificada. Os envios estão em pausa.', copyPaused: 'Envios em pausa. A cópia da conta não foi eliminada.',
  copyGone: 'A cópia anterior não foi encontrada. Os envios pararam.', copyOwner: 'Este diário está associado a outra conta. Os envios estão bloqueados.',
  copyOffNote: 'Ao desligar, pedes para apagar o conteúdo da cópia. Fica na conta uma marca aleatória, sem dados do diário, para bloquear envios antigos. O diário deste dispositivo mantém-se.',
  deleteChanged: 'A cópia pode ter mudado. A eliminação e os envios estão em pausa.', deleteNotice: 'Se apagares, fica na conta apenas uma marca técnica sem dados do diário. O diário local mantém-se.',
  deleteReview: 'Rever eliminação', deleteKeep: 'Manter a cópia e parar os envios', deleteCurrent: 'Apagar esta versão',
  copySafeHere: 'O diário deste dispositivo mantém-se.', deleteWaiting: 'Envios parados. Falta confirmar a eliminação na conta. Volta a entrar na mesma conta se saíres.',
  deleteRetry: 'Verificar eliminação', deleteRemote: 'Apagar cópia da conta',
  localChanged: 'Outro separador alterou o diário. Para evitar perdas, guarda o que escreveste e volta a abrir a app.',
  beforeDiary: 'Antes de abrir o diário', otherWindow: 'Outra janela da Petit Nuvem pode ter uma versão anterior. Guarda o que estiveres a fazer nessa janela e fecha-a antes de continuar aqui.', windowsClosed: 'Já fechei as outras janelas',
  unknownMap: 'Esta versão da app ainda não consegue abrir o mapa da ilha. Os dados estão intactos. Atualiza a app e tenta novamente.',
  localUnreadable: 'Não foi possível ler o diário. Preservámos o original. Guarda-o antes de recuperar uma cópia.',
  exitNote: 'Se mantiveres o diário e o Caderno aqui, quem usar este navegador poderá vê-los mesmo depois de saíres. A cópia na conta fica independente.',
  exitKeep: 'Sair e manter aqui', exitRemove: 'Sair e remover daqui',
  clearPending: 'Ainda falta remover ficheiros locais. Volta a abrir a app neste dispositivo.'
});
Object.assign(window.DiaryI18n.en, {
  copyDetails: 'The account excludes photos and recordings. Restoring turns memory off and clears test chat history. The local notebook stays here.',
  copyAndSync: ' and keep backing up', copyLocalOnly: 'Restore only on this device', copyRemoteFile: 'Export account copy',
  copyAttachments: 'Some local photos or recordings have no matching entry in your account. Export them before switching journals. Your current journal has been kept.',
  copyRetry: 'Try again', copySaving: 'Updating backup…', copyWaiting: 'Account changes are still unconfirmed.',
  copyRecheck: 'We need to check your backup. Uploads are paused.', copyPaused: 'Uploads paused. Your account backup has not been deleted.',
  copyGone: 'The previous backup was not found. Uploads have stopped.', copyOwner: 'This journal belongs to another account. Uploads are blocked.',
  copyOffNote: 'Turning this off requests removal of the backup contents. A random marker without journal data stays in your account to block older uploads. Your local journal stays here.',
  deleteChanged: 'The backup may have changed. Deletion and uploads are paused.', deleteNotice: 'Deleting leaves only a technical marker without journal data in your account. Your local journal stays here.',
  deleteReview: 'Review deletion', deleteKeep: 'Keep the backup and stop uploads', deleteCurrent: 'Delete this version',
  copySafeHere: 'The journal on this device stays here.', deleteWaiting: 'Uploads stopped. Account deletion of the backup is still unconfirmed. If you sign out, sign back in to the same account.',
  deleteRetry: 'Check deletion', deleteRemote: 'Delete account backup',
  localChanged: 'Another tab changed the journal. Keep a copy of what you typed and reopen the app.',
  beforeDiary: 'Before opening the journal', otherWindow: 'Another Petit Nuvem window may have an older version. Save your work in that window and close it before continuing here.', windowsClosed: 'I’ve closed the other windows',
  unknownMap: 'This version of the app can’t open the island map yet. Your data is unchanged. Update the app and try again.',
  localUnreadable: 'We could not read the journal. The original is intact. Save it before restoring a backup.',
  exitNote: 'If you keep your journal and notebook here, anyone using this browser may see them after you sign out. Your account backup is separate.',
  exitKeep: 'Sign out and keep here', exitRemove: 'Sign out and remove here',
  clearPending: 'Some local files still need to be removed. Reopen the app on this device.'
});
Object.assign(window.DiaryI18n.es, {
  copyDetails: 'La cuenta no incluye fotos ni grabaciones. Al recuperar, se desactiva la memoria y se borra el historial de prueba. Se conserva el cuaderno local.',
  copyAndSync: ' y seguir guardando copias', copyLocalOnly: 'Recuperar solo en este dispositivo', copyRemoteFile: 'Exportar el de la cuenta',
  copyAttachments: 'Algunas fotos o grabaciones locales no tienen una entrada en tu cuenta. Expórtalas antes de cambiar de diario. Se ha conservado el diario actual.',
  copyRetry: 'Volver a intentar', copySaving: 'Actualizando la copia…', copyWaiting: 'Hay cambios pendientes de confirmar en tu cuenta.',
  copyRecheck: 'Hay que verificar la copia. Los envíos están en pausa.', copyPaused: 'Envíos en pausa. La copia de tu cuenta no se ha borrado.',
  copyGone: 'No se encontró la copia anterior. Se han detenido los envíos.', copyOwner: 'Este diario está asociado a otra cuenta. Se han bloqueado los envíos.',
  copyOffNote: 'Al desactivar esta opción, solicitas eliminar el contenido de la copia. Queda en la cuenta una marca aleatoria sin datos del diario para bloquear envíos antiguos. El diario de este dispositivo se conserva.',
  deleteChanged: 'La copia puede haber cambiado. El borrado y los envíos están en pausa.', deleteNotice: 'Si borras la copia, solo queda una marca técnica sin datos del diario en tu cuenta. Se conserva el diario local.',
  deleteReview: 'Revisar el borrado', deleteKeep: 'Conservar la copia y detener los envíos', deleteCurrent: 'Borrar esta versión',
  copySafeHere: 'Se conserva el diario de este dispositivo.', deleteWaiting: 'Envíos detenidos. Falta confirmar el borrado de la copia. Si sales, vuelve a entrar con la misma cuenta.',
  deleteRetry: 'Comprobar el borrado', deleteRemote: 'Borrar la copia de la cuenta',
  localChanged: 'Otra pestaña ha cambiado el diario. Guarda lo que has escrito y vuelve a abrir la app.',
  beforeDiary: 'Antes de abrir el diario', otherWindow: 'Otra ventana de Petit Nuvem podría tener una versión anterior. Guarda lo que estés haciendo en esa ventana y ciérrala antes de continuar aquí.', windowsClosed: 'Ya he cerrado las demás ventanas',
  unknownMap: 'Esta versión de la app aún no puede abrir el mapa de la isla. Tus datos siguen intactos. Actualiza la app y vuelve a intentarlo.',
  localUnreadable: 'No se pudo leer el diario. Conservamos el original. Guárdalo antes de recuperar una copia.',
  exitNote: 'Si dejas aquí el diario y el cuaderno, cualquier persona que use este navegador podrá verlos al cerrar la sesión. La copia en la cuenta es independiente.',
  exitKeep: 'Salir y conservar aquí', exitRemove: 'Salir y borrar de aquí',
  clearPending: 'Quedan archivos locales por borrar. Vuelve a abrir la app en este dispositivo.'
});
Object.assign(window.DiaryI18n.fr, {
  copyDetails: 'Le compte ne contient ni photos ni enregistrements. La restauration désactive la mémoire et efface les conversations de test. Le carnet local est conservé.',
  copyAndSync: ' et poursuivre les sauvegardes', copyLocalOnly: 'Restaurer sur cet appareil uniquement', copyRemoteFile: 'Exporter la copie du compte',
  copyAttachments: 'Certaines photos ou certains enregistrements locaux n’ont pas d’entrée correspondante sur le compte. Exportez-les avant de changer de journal. Le journal actuel est conservé.',
  copyRetry: 'Réessayer', copySaving: 'Mise à jour de la copie…', copyWaiting: 'Des modifications restent à confirmer sur le compte.',
  copyRecheck: 'La copie doit être vérifiée. Les envois sont suspendus.', copyPaused: 'Envois suspendus. La copie du compte n’a pas été supprimée.',
  copyGone: 'La copie précédente est introuvable. Les envois sont arrêtés.', copyOwner: 'Ce journal est associé à un autre compte. Les envois sont bloqués.',
  copyOffNote: 'En désactivant cette option, vous demandez la suppression du contenu de la copie. Un marqueur aléatoire sans données du journal reste dans le compte pour bloquer les anciens envois. Le journal reste sur cet appareil.',
  deleteChanged: 'La copie a pu changer. Suppression et envois sont suspendus.', deleteNotice: 'Seul un marqueur technique sans données du journal restera dans le compte. Le journal local sera conservé.',
  deleteReview: 'Vérifier la suppression', deleteKeep: 'Garder la copie et arrêter les envois', deleteCurrent: 'Supprimer cette version',
  copySafeHere: 'Le journal reste sur cet appareil.', deleteWaiting: 'Envois arrêtés. La suppression reste à confirmer. Si vous vous déconnectez, reconnectez-vous au même compte.',
  deleteRetry: 'Vérifier la suppression', deleteRemote: 'Supprimer la copie du compte',
  localChanged: 'Un autre onglet a modifié le journal. Conservez votre saisie et rouvrez l’application.',
  beforeDiary: 'Avant d’ouvrir le journal', otherWindow: 'Une autre fenêtre de Petit Nuvem utilise peut-être une ancienne version. Enregistrez votre travail dans cette fenêtre et fermez-la avant de continuer ici.', windowsClosed: 'J’ai fermé les autres fenêtres',
  unknownMap: 'Cette version de l’application ne peut pas encore ouvrir la carte de l’île. Vos données sont intactes. Mettez l’application à jour et réessayez.',
  localUnreadable: 'Lecture du journal impossible. Conservez l’original intact avant de restaurer une copie.',
  exitNote: 'Si vous gardez le journal et le carnet ici, toute personne utilisant ce navigateur pourra les voir après votre déconnexion. La copie du compte est indépendante.',
  exitKeep: 'Quitter et conserver ici', exitRemove: 'Quitter et effacer ici',
  clearPending: 'Des fichiers locaux restent à effacer. Rouvrez l’application sur cet appareil.'
});
// Ficheiros locais do diário. O utilizador escolhe o destino e confirma que guardou o ficheiro.
Object.assign(window.DiaryI18n.pt, {
  bkProtect: 'Proteger com palavra-passe',
  bkCounts: (b, r, p, a) => [b + (b === 1 ? ' bebé' : ' bebés'), r + (r === 1 ? ' registo' : ' registos'), p + (p === 1 ? ' fotografia' : ' fotografias'), a + (a === 1 ? ' gravação' : ' gravações')].join(' · '),
  bkPass: 'Palavra-passe da cópia', bkRepeat: 'Repete a palavra-passe', bkProtected: 'Criar cópia protegida',
  bkKeep: 'Usa pelo menos 12 caracteres. Guarda a palavra-passe num lugar seguro. Sem ela, ninguém poderá abrir a cópia.',
  bkMismatch: 'Escolhe uma palavra-passe com pelo menos 12 caracteres e repete-a nos dois campos.',
  bkPlain: 'Criar ZIP sem proteção', bkPlainWarn: 'Quem tiver acesso ao ZIP poderá ler o diário, ver as fotos e ouvir as gravações.',
  bkDownload: 'Descarregar ficheiro', bkSent: 'Confirma que encontras o ficheiro no destino escolhido. Para o verificar, abre-o em «Importar cópia».',
  bkConfirm: 'Já guardei o ficheiro', bkWait: 'A verificar a cópia…', bkCheck: 'Verificar cópia',
  bkWrong: 'Não foi possível abrir a cópia. Verifica a palavra-passe e o ficheiro.',
  bkMissing: n => (n === 1 ? 'Falta 1 anexo.' : 'Faltam ' + n + ' anexos.') + ' Mantivemos o teu diário intacto. Procura uma cópia completa.',
  bkChecked: 'Cópia verificada', bkFirst: 'Exportar primeiro o diário atual', bkRestore: 'Substituir o diário neste dispositivo',
  bkReplace: 'A importação substitui todos os perfis, registos e anexos locais. A cópia da conta fica intacta e os envios param. A memória da Nuvem é desligada e o histórico de teste é apagado.',
  bkFailed: 'Não foi possível concluir a importação. O diário anterior foi mantido. Verifica o espaço disponível e tenta novamente.',
  bkDone: 'Diário recuperado', bkLocal: 'O diário está neste dispositivo. Os envios para a conta estão desligados.',
  bkCleanup: 'Há ficheiros anteriores por remover. Volta a abrir a aplicação para tentar de novo.'
});
Object.assign(window.DiaryI18n.en, {
  bkProtect: 'Protect with a password',
  bkCounts: (b, r, p, a) => [b + (b === 1 ? ' baby' : ' babies'), r + (r === 1 ? ' record' : ' records'), p + (p === 1 ? ' photo' : ' photos'), a + (a === 1 ? ' recording' : ' recordings')].join(' · '),
  bkPass: 'Backup password', bkRepeat: 'Repeat the password', bkProtected: 'Create a protected backup',
  bkKeep: 'Use at least 12 characters. Keep this password safe. Nobody can open the backup without it.',
  bkMismatch: 'Use at least 12 characters and enter the same password in both fields.',
  bkPlain: 'Create an unprotected ZIP', bkPlainWarn: 'Anyone with the ZIP can read the journal, view the photos and listen to the recordings.',
  bkDownload: 'Download file', bkSent: 'Check the file is in the location you chose. To verify it, open it with “Import backup”.',
  bkConfirm: 'I saved the file', bkWait: 'Checking the backup…', bkCheck: 'Check backup',
  bkWrong: 'Could not open the backup. Check your password and file.',
  bkMissing: n => (n === 1 ? '1 attachment is missing.' : n + ' attachments are missing.') + ' Your journal is unchanged. Look for a complete backup.',
  bkChecked: 'Backup checked', bkFirst: 'Export current journal first', bkRestore: 'Replace the journal on this device',
  bkReplace: 'Importing replaces all local profiles, records and attachments. Your account copy stays intact and uploads stop. Cloud memory is switched off and test chat history is deleted.',
  bkFailed: 'The import could not be completed. Your previous journal is unchanged. Check available storage and try again.',
  bkDone: 'Journal restored', bkLocal: 'Your journal is on this device. Uploads to your account are off.',
  bkCleanup: 'Some previous files still need to be removed. Reopen the app to try again.'
});
Object.assign(window.DiaryI18n.es, {
  bkProtect: 'Proteger con contraseña',
  bkCounts: (b, r, p, a) => [b + (b === 1 ? ' bebé' : ' bebés'), r + (r === 1 ? ' registro' : ' registros'), p + (p === 1 ? ' foto' : ' fotos'), a + (a === 1 ? ' grabación' : ' grabaciones')].join(' · '),
  bkPass: 'Contraseña de la copia', bkRepeat: 'Repite la contraseña', bkProtected: 'Crear copia protegida',
  bkKeep: 'Usa al menos 12 caracteres. Guarda la contraseña en un lugar seguro. Sin ella nadie podrá abrir la copia.',
  bkMismatch: 'Usa al menos 12 caracteres e introduce la misma contraseña en ambos campos.',
  bkPlain: 'Crear ZIP sin protección', bkPlainWarn: 'Cualquier persona con el ZIP podrá leer el diario, ver las fotos y escuchar las grabaciones.',
  bkDownload: 'Descargar archivo', bkSent: 'Comprueba que el archivo está en el destino elegido. Para verificarlo, ábrelo desde «Importar copia».',
  bkConfirm: 'Ya he guardado el archivo', bkWait: 'Verificando la copia…', bkCheck: 'Verificar copia',
  bkWrong: 'No se ha podido abrir la copia. Comprueba la contraseña y el archivo.',
  bkMissing: n => (n === 1 ? 'Falta 1 archivo adjunto.' : 'Faltan ' + n + ' archivos adjuntos.') + ' El diario sigue intacto. Busca una copia completa.',
  bkChecked: 'Copia verificada', bkFirst: 'Exportar primero el diario actual', bkRestore: 'Sustituir el diario en este dispositivo',
  bkReplace: 'La importación sustituye todos los perfiles, registros y adjuntos locales. La copia de tu cuenta se conserva y los envíos se detienen. Se desactiva la memoria de Nuvem y se borra el historial de prueba.',
  bkFailed: 'No se ha podido completar la importación. Se ha conservado el diario anterior. Comprueba el espacio disponible e inténtalo de nuevo.',
  bkDone: 'Diario recuperado', bkLocal: 'Tu diario está en este dispositivo. Los envíos a la cuenta están desactivados.',
  bkCleanup: 'Quedan archivos anteriores por eliminar. Vuelve a abrir la aplicación para reintentarlo.'
});
Object.assign(window.DiaryI18n.fr, {
  bkProtect: 'Protéger par mot de passe',
  bkCounts: (b, r, p, a) => [b + (b === 1 ? ' bébé' : ' bébés'), r + (r === 1 ? ' entrée' : ' entrées'), p + (p === 1 ? ' photo' : ' photos'), a + (a === 1 ? ' enregistrement' : ' enregistrements')].join(' · '),
  bkPass: 'Mot de passe de la sauvegarde', bkRepeat: 'Répète le mot de passe', bkProtected: 'Créer une sauvegarde protégée',
  bkKeep: 'Utilise au moins 12 caractères. Conserve le mot de passe en lieu sûr. Sans lui, personne ne pourra ouvrir la sauvegarde.',
  bkMismatch: 'Utilise au moins 12 caractères et saisis le même mot de passe dans les deux champs.',
  bkPlain: 'Créer un ZIP sans protection', bkPlainWarn: 'Toute personne ayant accès au ZIP pourra lire le journal, voir les photos et écouter les enregistrements.',
  bkDownload: 'Télécharger le fichier', bkSent: 'Vérifie que le fichier se trouve à l’endroit choisi. Pour le contrôler, ouvre-le avec « Importer une sauvegarde ».',
  bkConfirm: 'J’ai enregistré le fichier', bkWait: 'Vérification en cours…', bkCheck: 'Vérifier la sauvegarde',
  bkWrong: 'Impossible d’ouvrir la sauvegarde. Vérifie le mot de passe et le fichier.',
  bkMissing: n => (n === 1 ? 'Il manque 1 pièce jointe.' : 'Il manque ' + n + ' pièces jointes.') + ' Le journal reste intact. Cherche une sauvegarde complète.',
  bkChecked: 'Sauvegarde vérifiée', bkFirst: 'Exporter d’abord le journal actuel', bkRestore: 'Remplacer le journal sur cet appareil',
  bkReplace: 'L’importation remplace tous les profils, les entrées et les pièces jointes sur cet appareil. La copie du compte est conservée et les envois s’arrêtent. La mémoire de Nuvem est désactivée et l’historique de test est effacé.',
  bkFailed: 'L’importation n’a pas abouti. Le journal précédent a été conservé. Vérifie l’espace disponible et réessaie.',
  bkDone: 'Journal restauré', bkLocal: 'Le journal est sur cet appareil. Les envois vers ton compte sont désactivés.',
  bkCleanup: 'Il reste des fichiers à supprimer. Rouvre l’application pour réessayer.'
});
Object.assign(window.DiaryI18n.pt, {
  walkHome: 'Voltar à ilha', walkStart: 'Explorar', walkExit: 'Sair', walkFarm: 'Pomar', walkIn: 'Entrar', walkStop: 'Parar',
  walkKeys: 'Arrasta o botão ou usa as setas para andar', walkHint: 'Toca no chão ou arrasta o botão', walkBridge: 'Atravessar a ponte'
});
Object.assign(window.DiaryI18n.en, {
  walkHome: 'Back to the island', walkStart: 'Explore', walkExit: 'Exit', walkFarm: 'Orchard', walkIn: 'Enter', walkStop: 'Stop',
  walkKeys: 'Drag the knob or use the arrow keys to walk', walkHint: 'Tap the ground or drag the knob', walkBridge: 'Cross the bridge'
});
Object.assign(window.DiaryI18n.es, {
  walkHome: 'Volver a la isla', walkStart: 'Explorar', walkExit: 'Salir', walkFarm: 'Frutales', walkIn: 'Entrar', walkStop: 'Parar',
  walkKeys: 'Arrastra el botón o usa las flechas para caminar', walkHint: 'Toca el suelo o arrastra el botón', walkBridge: 'Cruzar el puente'
});
Object.assign(window.DiaryI18n.fr, {
  walkHome: 'Revenir sur l’île', walkStart: 'Explorer', walkExit: 'Quitter', walkFarm: 'Verger', walkIn: 'Entrer', walkStop: 'Arrêter',
  walkKeys: 'Fais glisser le bouton ou utilise les flèches pour marcher', walkHint: 'Touche le sol ou déplace le bouton', walkBridge: 'Traverser le pont'
});

// Ações de exploração dentro de cada espaço. Nenhuma destas frases é uma fala da Nuvem.
Object.assign(window.DiaryI18n.pt, { inside: {
  shortcuts: 'Atalhos', next: 'Próximo objeto', finish: 'Termina primeiro a atividade no Monte.',
  stove: 'Ver a sugestão de hoje', jars: 'Procurar receitas', table: 'Escrever no diário', cradle: 'Embalar o berço',
  rocked: 'O berço embalou devagar.', sun: 'Olhar pela janela', light: 'Entrou um raio de sol.', stars: 'Há estrelas à janela.',
  pick: 'Colher uma maçã', fence: 'Ver a quinta', swing: 'Andar de baloiço', seated: 'Um balanço entre os ramos.',
  fish: 'Espreitar o lago', splash: 'Um peixe veio à superfície!', rest: 'Descansar no monte', quiet: 'Um momento de sossego junto ao lago.',
  basket: 'Cesto', put: 'Pôr fruta no cesto', take: 'Retirar a fruta', empty: 'O cesto ficou vazio.', filled: 'Fruta no cesto. Podes voltar a tocar para a tirar.'
} });
Object.assign(window.DiaryI18n.en, { inside: {
  shortcuts: 'Shortcuts', next: 'Next object', finish: 'Finish the activity on the hill first.',
  stove: 'Today’s recipe idea', jars: 'Find recipes', table: 'Write in the diary', cradle: 'Rock the cradle',
  rocked: 'The cradle rocked gently.', sun: 'Look out of the window', light: 'A ray of sunshine came in.', stars: 'There are stars outside.',
  pick: 'Pick an apple', fence: 'See the farm', swing: 'Play on the swing', seated: 'A swing among the branches.',
  fish: 'Look in the pond', splash: 'A fish came to the surface!', rest: 'Rest on the hill', quiet: 'A quiet moment by the pond.',
  basket: 'Basket', put: 'Put fruit in the basket', take: 'Take out the fruit', empty: 'The basket is empty now.', filled: 'Fruit in the basket. Tap again to take it out.'
} });
Object.assign(window.DiaryI18n.es, { inside: {
  shortcuts: 'Atajos', next: 'Siguiente objeto', finish: 'Termina primero la actividad en la colina.',
  stove: 'Ver la receta de hoy', jars: 'Buscar recetas', table: 'Escribir en el diario', cradle: 'Mecer la cuna',
  rocked: 'La cuna se ha mecido suavemente.', sun: 'Mirar por la ventana', light: 'Ha entrado un rayo de sol.', stars: 'Hay estrellas en la ventana.',
  pick: 'Recoger una manzana', fence: 'Ver la granja', swing: 'Columpiarse', seated: 'Un columpio entre las ramas.',
  fish: 'Mirar el lago', splash: '¡Un pez ha salido a la superficie!', rest: 'Descansar en la colina', quiet: 'Un momento de calma junto al lago.',
  basket: 'Cesta', put: 'Poner fruta en la cesta', take: 'Sacar la fruta', empty: 'La cesta se ha quedado vacía.', filled: 'Fruta en la cesta. Vuelve a tocar para sacarla.'
} });
Object.assign(window.DiaryI18n.fr, { inside: {
  shortcuts: 'Accès rapide', next: 'Objet suivant', finish: 'Termine d’abord l’activité sur la colline.',
  stove: 'Voir la recette du jour', jars: 'Chercher des recettes', table: 'Écrire dans le journal', cradle: 'Bercer le berceau',
  rocked: 'Le berceau a bougé doucement.', sun: 'Regarder par la fenêtre', light: 'Un rayon de soleil est entré.', stars: 'On voit des étoiles par la fenêtre.',
  pick: 'Cueillir une pomme', fence: 'Voir la ferme', swing: 'Faire de la balançoire', seated: 'Un petit tour entre les branches.',
  fish: 'Observer le lac', splash: 'Un poisson est remonté à la surface !', rest: 'Se reposer sur la colline', quiet: 'Un instant de calme au bord du lac.',
  basket: 'Panier', put: 'Mettre un fruit dans le panier', take: 'Retirer le fruit', empty: 'Le panier est vide.', filled: 'Le fruit est dans le panier. Touche-le à nouveau pour le retirer.'
} });

// Os quatro espaços partilham a primeira prova de cada alimento.
Object.assign(window.DiaryI18n.pt, { tastes: {
  title: { horta: 'Colheita de sabores', cozinha: 'O cesto da Nuvem', casa: 'Álbum de sabores', arvore: 'Árvore dos sabores' },
  go: { horta: 'Voltar à Horta', cozinha: 'Levar à Cozinha', casa: 'Visitar a Casinha', arvore: 'Ir até à Árvore' },
  first: 'Primeira prova', last: 'Última prova', all: 'Todos os sabores', choose: 'Escolher outro alimento',
  born: n => n === 1 ? 'Uma nova descoberta na Horta!' : n + ' novas descobertas na Horta!',
  idea: 'Uma ideia da Nuvem', none: 'Por agora, não há uma sugestão do livro para este alimento.',
  page: 'A primeira vez', flower: n => 'Flor n.º ' + n,
  blossom: 'Cada alimento novo faz abrir uma flor.', draft: 'Guarda primeiro o que deixaste por terminar.'
} });
Object.assign(window.DiaryI18n.en, { tastes: {
  title: { horta: 'Harvest of flavours', cozinha: 'Cloud’s basket', casa: 'Flavour album', arvore: 'The tasting tree' },
  go: { horta: 'Back to the garden', cozinha: 'Take to the kitchen', casa: 'Visit the little house', arvore: 'Visit the tree' },
  first: 'First taste', last: 'Last taste', all: 'All flavours', choose: 'Choose another food',
  born: n => n === 1 ? 'A new discovery in the garden!' : n + ' new discoveries in the garden!',
  idea: 'An idea from Cloud', none: 'There’s no suggestion from the cookbook for this food just yet.',
  page: 'The first time', flower: n => 'Flower no. ' + n,
  blossom: 'A flower blooms for every new food.', draft: 'Save your unfinished work first.'
} });
Object.assign(window.DiaryI18n.es, { tastes: {
  title: { horta: 'Cosecha de sabores', cozinha: 'La cesta de Nube', casa: 'Álbum de sabores', arvore: 'El árbol de los sabores' },
  go: { horta: 'Volver al huerto', cozinha: 'Llevar a la cocina', casa: 'Visitar la casita', arvore: 'Ir al árbol' },
  first: 'Primera vez', last: 'Última vez', all: 'Todos los sabores', choose: 'Elegir otro alimento',
  born: n => n === 1 ? '¡Un nuevo descubrimiento en el huerto!' : '¡' + n + ' nuevos descubrimientos en el huerto!',
  idea: 'Una idea de Nube', none: 'Por ahora no hay sugerencias del recetario para este alimento.',
  page: 'La primera vez', flower: n => 'Flor n.º ' + n,
  blossom: 'Cada alimento nuevo hace que se abra una flor.', draft: 'Guarda primero lo que tienes pendiente.'
} });
Object.assign(window.DiaryI18n.fr, { tastes: {
  title: { horta: 'Récolte de saveurs', cozinha: 'Le panier de Nuage', casa: 'Album des saveurs', arvore: 'L’arbre des saveurs' },
  go: { horta: 'Retour au potager', cozinha: 'Emporter en cuisine', casa: 'Visiter la maisonnette', arvore: 'Aller à l’arbre' },
  first: 'Première dégustation', last: 'Dernière dégustation', all: 'Toutes les saveurs', choose: 'Choisir un autre aliment',
  born: n => n === 1 ? 'Une nouvelle découverte au potager !' : n + ' nouvelles découvertes au potager !',
  idea: 'Une idée de Nuage', none: 'Le livre ne propose pas encore de recette pour cet aliment.',
  page: 'La première fois', flower: n => 'Fleur n° ' + n,
  blossom: 'Une fleur s’ouvre pour chaque nouvel aliment.', draft: 'Enregistre d’abord ce qui est en cours.'
} });

// A Horta e o Pomar dos Sabores. Os nomes das plantas vêm do catálogo no idioma do perfil.
Object.assign(window.DiaryI18n.pt, { garden: {
  beds: 'Horta', orchard: 'Pomar', farm: 'Quinta', find: 'Ir até um alimento',
  title: 'O Pomar dos Sabores', toOrchard: 'Ir ao Pomar dos Sabores', toBeds: 'Voltar à Horta',
  trees: 'Árvores de fruto', berries: 'Canteiros de fruta', tropical: 'Frutos tropicais',
  basket: 'Cesto da colheita', empty: 'Colhe fruta para encher o cesto.',
  returnFruit: 'Voltar ao Pomar com o cesto', fromOrchard: 'Do Pomar',
  born: n => n === 1 ? 'Cresceu um novo fruto no Pomar!' : 'Cresceram ' + n + ' novos frutos no Pomar!'
} });
Object.assign(window.DiaryI18n.en, { garden: {
  beds: 'Garden', orchard: 'Orchard', farm: 'Farm', find: 'Walk to a food',
  title: 'The Orchard of Flavours', toOrchard: 'Go to the Orchard of Flavours', toBeds: 'Back to the garden',
  trees: 'Fruit trees', berries: 'Fruit beds', tropical: 'Tropical fruits',
  basket: 'Harvest basket', empty: 'Pick some fruit to fill your basket.',
  returnFruit: 'Take the basket back to the orchard', fromOrchard: 'From the orchard',
  born: n => n === 1 ? 'A new fruit grew in the orchard!' : n + ' new fruits grew in the orchard!'
} });
Object.assign(window.DiaryI18n.es, { garden: {
  beds: 'Huerto', orchard: 'Frutales', farm: 'Granja', find: 'Ir a un alimento',
  title: 'Los Frutales de los Sabores', toOrchard: 'Ir a los Frutales de los Sabores', toBeds: 'Volver al huerto',
  trees: 'Árboles frutales', berries: 'Bancales de fruta', tropical: 'Frutas tropicales',
  basket: 'Cesta de la cosecha', empty: 'Recoge fruta para llenar la cesta.',
  returnFruit: 'Volver a los frutales con la cesta', fromOrchard: 'De los frutales',
  born: n => n === 1 ? '¡Ha crecido una fruta nueva en los frutales!' : '¡Han crecido ' + n + ' frutas nuevas en los frutales!'
} });
Object.assign(window.DiaryI18n.fr, { garden: {
  beds: 'Potager', orchard: 'Verger', farm: 'Ferme', find: 'Aller à un aliment',
  title: 'Le Verger des saveurs', toOrchard: 'Aller au Verger des saveurs', toBeds: 'Retour au potager',
  trees: 'Arbres fruitiers', berries: 'Carrés de fruits', tropical: 'Fruits tropicaux',
  basket: 'Panier de récolte', empty: 'Cueille des fruits pour remplir le panier.',
  returnFruit: 'Retour au verger avec le panier', fromOrchard: 'Du verger',
  born: n => n === 1 ? 'Un nouveau fruit a poussé dans le verger !' : n + ' nouveaux fruits ont poussé dans le verger !'
} });

// A rega e o transporte não guardam refeições.
Object.assign(window.DiaryI18n.pt, { harvest: {
  put: 'Pôr no cesto', add: 'Juntar ao cesto', take: 'Tirar do cesto', only: name => 'Levar só ' + name,
  basket: 'Cesto da Nuvem', total: n => n + ' alimentos', remove: 'Retirar',
  hint: 'Podes juntar mais alimentos na Horta e no Pomar. Só fica no diário o que confirmares à mesa.',
  water: 'Regar', watered: name => name + ' · Rega feita!', pick: 'Colher', travel: 'Levar à Cozinha', cancel: 'Largar'
} });
Object.assign(window.DiaryI18n.en, { harvest: {
  put: 'Add to basket', add: 'Add to basket', take: 'Take out', only: name => 'Take only ' + name,
  basket: 'Cloud’s basket', total: n => n + ' foods', remove: 'Remove',
  hint: 'You can add more foods in the garden and orchard. Only what you confirm at the table goes in the diary.',
  water: 'Water', watered: name => name + ' · Watered!', pick: 'Pick', travel: 'Take to the Kitchen', cancel: 'Put down'
} });
Object.assign(window.DiaryI18n.es, { harvest: {
  put: 'Poner en la cesta', add: 'Añadir a la cesta', take: 'Sacar de la cesta', only: name => 'Llevar solo ' + name,
  basket: 'La cesta de Nube', total: n => n + ' alimentos', remove: 'Quitar',
  hint: 'Puedes añadir más alimentos en el huerto y los frutales. Solo se guarda en el diario lo que confirmes en la mesa.',
  water: 'Regar', watered: name => name + ' · ¡Riego listo!', pick: 'Cosechar', travel: 'Llevar a la Cocina', cancel: 'Soltar'
} });
Object.assign(window.DiaryI18n.fr, { harvest: {
  put: 'Mettre au panier', add: 'Ajouter au panier', take: 'Sortir du panier', only: name => 'Emporter uniquement ' + name,
  basket: 'Le panier de Nuage', total: n => n + ' aliments', remove: 'Retirer',
  hint: 'Tu peux ajouter des aliments au potager et au verger. Seul ce que tu confirmes à table est noté dans le journal.',
  water: 'Arroser', watered: name => name + ' · Arrosage terminé !', pick: 'Cueillir', travel: 'Porter à la Cuisine', cancel: 'Déposer'
} });

// A mesa da Nuvem usa os ingredientes e os passos traduzidos do livro.
Object.assign(window.DiaryI18n.pt, { cook: {
  start: 'Cozinhar com a Nuvem', swap: 'Trocar receita', take: 'Tirar do cesto', inBowl: 'Na taça',
  undo: 'Devolver ao cesto', mix: 'Mexer com a Nuvem', extra: 'Também na receita',
  hint: 'Toca num alimento para o tirar ou voltar a pôr no cesto.',
  begin: 'Começar', finish: 'Empratar', ready: 'À mesa!', note: 'A Nuvem preparou a receita contigo. O diário ficou como estava.'
} });
Object.assign(window.DiaryI18n.en, { cook: {
  start: 'Cook with Cloud', swap: 'Change recipe', take: 'Take from the basket', inBowl: 'In the bowl',
  undo: 'Put back in the basket', mix: 'Stir with Cloud', extra: 'Also in the recipe',
  hint: 'Tap a food to take it out or put it back in the basket.',
  begin: 'Start', finish: 'Plate up', ready: 'Time to eat!', note: 'You made the recipe with Cloud. Your diary is unchanged.'
} });
Object.assign(window.DiaryI18n.es, { cook: {
  start: 'Cocinar con Nube', swap: 'Cambiar receta', take: 'Sacar de la cesta', inBowl: 'En el cuenco',
  undo: 'Devolver a la cesta', mix: 'Remover con Nube', extra: 'También en la receta',
  hint: 'Toca un alimento para sacarlo o volver a ponerlo en la cesta.',
  begin: 'Empezar', finish: 'Emplatar', ready: '¡A la mesa!', note: 'Has preparado la receta con Nube. Tu diario sigue igual.'
} });
Object.assign(window.DiaryI18n.fr, { cook: {
  start: 'Cuisiner avec Nuage', swap: 'Changer de recette', take: 'Sortir du panier', inBowl: 'Dans le bol',
  undo: 'Remettre dans le panier', mix: 'Mélanger avec Nuage', extra: 'Aussi dans la recette',
  hint: 'Touche un aliment pour le sortir du panier ou le remettre dedans.',
  begin: 'Commencer', finish: 'Dresser le plat', ready: 'À table !', note: 'Tu as préparé la recette avec Nuage. Ton journal reste inchangé.'
} });

// O prato viaja com a Nuvem. É a família que confirma cada prova.
Object.assign(window.DiaryI18n.pt, { dining: {
  travel: 'Levar à Casinha', undo: 'Desfazer', title: 'À mesa na Casinha', serve: 'Servir a refeição',
  hint: 'Serve o prato à mesa. Só guardamos o que confirmares no fim.',
  tried: 'O que provou o bebé?', already: 'Já registado', review: 'Rever a refeição',
  save: 'Guardar no diário', saved: 'Refeição guardada', stay: 'Ficar na Casinha',
  changed: 'O diário ou o perfil mudou. Volta a abrir a refeição.',
  conflict: 'Estes alimentos já estão nessa refeição. Retirá-los do rascunho?',
  discard: 'Sair da mesa e perder o que ainda não guardaste?'
} });
Object.assign(window.DiaryI18n.en, { dining: {
  travel: 'Take to the little house', undo: 'Undo', title: 'At the table', serve: 'Serve the meal',
  hint: 'Bring the dish to the table. Only what you confirm at the end will be saved.',
  tried: 'What did your baby try?', already: 'Already logged', review: 'Review meal',
  save: 'Save to diary', saved: 'Meal saved', stay: 'Stay in the little house',
  changed: 'The diary or profile has changed. Open the meal again.',
  conflict: 'These foods are already in that meal. Remove them from this draft?',
  discard: 'Leave the table and discard your unsaved changes?'
} });
Object.assign(window.DiaryI18n.es, { dining: {
  travel: 'Llevar a la casita', undo: 'Deshacer', title: 'A la mesa en la casita', serve: 'Servir la comida',
  hint: 'Sirve el plato en la mesa. Solo guardaremos lo que confirmes al final.',
  tried: '¿Qué probó el bebé?', already: 'Ya registrado', review: 'Revisar la comida',
  save: 'Guardar en el diario', saved: 'Comida guardada', stay: 'Seguir en la casita',
  changed: 'El diario o el perfil ha cambiado. Vuelve a abrir la comida.',
  conflict: 'Estos alimentos ya están en esa comida. ¿Quitarlos del borrador?',
  discard: '¿Dejar la mesa y perder los cambios sin guardar?'
} });
Object.assign(window.DiaryI18n.fr, { dining: {
  travel: 'Apporter à la maisonnette', undo: 'Annuler', title: 'À table dans la maisonnette', serve: 'Servir le repas',
  hint: 'Pose le plat sur la table. Seul ce que tu confirmes à la fin sera enregistré.',
  tried: 'Qu’a goûté bébé ?', already: 'Déjà noté', review: 'Vérifier le repas',
  save: 'Noter dans le journal', saved: 'Repas enregistré', stay: 'Rester dans la maisonnette',
  changed: 'Le journal ou le profil a changé. Rouvre le repas.',
  conflict: 'Ces aliments figurent déjà dans ce repas. Les retirer du brouillon ?',
  discard: 'Quitter la table et perdre les modifications non enregistrées ?'
} });

Object.assign(window.DiaryI18n.pt, { bloom: {
  open: n => n === 1 ? 'Nasceu uma flor!' : 'Nasceram ' + n + ' flores!',
  tried: n => n === 1 ? 'Primeira prova' : 'Primeiras provas', joy: 'Que descoberta!', go: 'Ir à Árvore'
} });
Object.assign(window.DiaryI18n.en, { bloom: {
  open: n => n === 1 ? 'A flower bloomed!' : n + ' flowers bloomed!',
  tried: n => n === 1 ? 'First taste' : 'First tastes', joy: 'What a discovery!', go: 'Visit the tree'
} });
Object.assign(window.DiaryI18n.es, { bloom: {
  open: n => n === 1 ? '¡Ha brotado una flor!' : '¡Han brotado ' + n + ' flores!',
  tried: n => n === 1 ? 'Primer sabor' : 'Primeros sabores', joy: '¡Qué descubrimiento!', go: 'Ir al árbol'
} });
Object.assign(window.DiaryI18n.fr, { bloom: {
  open: n => n === 1 ? 'Une fleur a éclos !' : n + ' fleurs ont éclos !',
  tried: n => n === 1 ? 'Première dégustation' : 'Premières dégustations', joy: 'Quelle découverte !', go: 'Voir l’arbre'
} });

Object.assign(window.DiaryI18n.pt, { simpleTaste: {
  title: 'Prova simples', go: 'Prova simples na Casinha', only: 'Para a prova simples',
  hint: 'Não há receita para este cesto. Podes registar uma prova simples.',
  atTable: 'Escolhe só o que o bebé provou. Guardamos quando confirmares.'
} });
Object.assign(window.DiaryI18n.es, { simpleTaste: {
  title: 'Prueba sencilla', go: 'Prueba sencilla en la Casita', only: 'Para la prueba sencilla',
  hint: 'No hay recetas para esta cesta. Puedes registrar una prueba sencilla.',
  atTable: 'Elige solo lo que probó el bebé. Lo guardaremos cuando confirmes.'
} });
Object.assign(window.DiaryI18n.en, { simpleTaste: {
  title: 'Simple tasting', go: 'Tasting at the little house', only: 'For the tasting',
  hint: 'No recipe matches this basket. You can log a simple tasting.',
  atTable: 'Choose only what your baby tasted. We’ll save it when you confirm.'
} });
Object.assign(window.DiaryI18n.fr, { simpleTaste: {
  title: 'Dégustation simple', go: 'Dégustation à la maisonnette', only: 'Pour la dégustation',
  hint: 'Aucune recette ne correspond à ce panier. Tu peux noter une dégustation simple.',
  atTable: 'Choisis seulement ce que bébé a goûté. On enregistre quand tu confirmes.'
} });

Object.assign(window.DiaryI18n.pt, { pantry: {
  hint: 'O que levas no cesto só conta como prova se confirmares na Casinha.',
  used: 'Do cesto para a taça', aside: 'Fica de lado', back: 'Voltar à Horta com o cesto',
  none: 'Não encontrei uma receita disponível para este cesto nesta fase.'
} });
Object.assign(window.DiaryI18n.es, { pantry: {
  hint: 'Solo se anotará lo que confirmes que tu bebé ha probado en la casita.',
  used: 'De la cesta al bol', aside: 'Se queda aparte', back: 'Volver al huerto con la cesta',
  none: 'No he encontrado una receta disponible para esta cesta en esta etapa.'
} });
Object.assign(window.DiaryI18n.en, { pantry: {
  hint: 'Only the foods you confirm at the little house will count as tasted.',
  used: 'From basket to bowl', aside: 'Set aside', back: 'Take the basket back to the garden',
  none: 'I couldn’t find a recipe for this basket at this stage.'
} });
Object.assign(window.DiaryI18n.fr, { pantry: {
  hint: 'Seuls les aliments que tu confirmes à la maisonnette seront notés comme goûtés.',
  used: 'Du panier au bol', aside: 'De côté', back: 'Retour au potager avec le panier',
  none: 'Je n’ai trouvé aucune recette disponible pour ce panier à cette étape.'
} });

// Ida ao Mercadinho a partir de uma receita da Cozinha.
Object.assign(window.DiaryI18n.pt, { market: {
  go: 'Ir ao Mercadinho', back: 'Levar à Cozinha', cancel: 'Voltar sem recolher', list: 'Receita',
  missing: 'Para ir buscar', packed: 'No cesto', take: 'Recolher', undo: 'Devolver', optional: 'Opcional', either: 'Pêssego ou morango',
  soycream: 'Natas de soja', sauce: 'Queijo fresco ou natas de soja', choose: 'Escolhe uma opção',
  none: 'Nenhuma das alternativas corresponde a este perfil.', parsley: 'Salsa picada',
  water: ml => ml + ' ml de água', cheeseQty: '2 colheres de sopa de queijo fresco', soyQty: '2 colheres de sopa de natas de soja',
  sauceStep: 'Envolve tudo com o queijo fresco ou as natas de soja e a raspa de limão.',
  soyStep: 'Envolve tudo com as natas de soja e a raspa de limão.',
  without: { 0: 'Deixa arrefecer até ficar morno.', 11: 'Esmaga com um garfo ou tritura.',
    22: 'Confirma que não há espinhas e esmaga com o azeite.', 35: 'É um lanche rápido e sem açúcar.' },
  hint: 'Toca num alimento para o pôr no cesto. Toca de novo para o devolver.'
} });
Object.assign(window.DiaryI18n.es, { market: {
  go: 'Ir al mercadito', back: 'Llevar a la cocina', cancel: 'Volver sin recoger', list: 'Receta',
  missing: 'Para recoger', packed: 'En la cesta', take: 'Recoger', undo: 'Devolver', optional: 'Opcional', either: 'Melocotón o fresa',
  soycream: 'Nata de soja', sauce: 'Queso fresco o nata de soja', choose: 'Elige una opción',
  none: 'Ninguna de las alternativas corresponde a este perfil.', parsley: 'Perejil picado',
  water: ml => ml + ' ml de agua', cheeseQty: '2 cucharadas soperas de queso fresco', soyQty: '2 cucharadas soperas de nata de soja',
  sauceStep: 'Mezcla todo con el queso fresco o la nata de soja y la ralladura de limón.',
  soyStep: 'Mezcla todo con la nata de soja y la ralladura de limón.',
  without: { 0: 'Deja enfriar hasta que esté tibio.', 11: 'Chafa con un tenedor o tritura.',
    22: 'Comprueba que no haya espinas y chafa con el aceite.', 35: 'Es una merienda rápida y sin azúcar.' },
  hint: 'Toca un alimento para ponerlo en la cesta. Vuelve a tocarlo para devolverlo.'
} });
Object.assign(window.DiaryI18n.en, { market: {
  go: 'Go to the market', back: 'Take to the kitchen', cancel: 'Go back without collecting', list: 'Recipe',
  missing: 'To collect', packed: 'In the basket', take: 'Collect', undo: 'Put back', optional: 'Optional', either: 'Peach or strawberry',
  soycream: 'Soya cream', sauce: 'Fresh cheese or soya cream', choose: 'Choose one option',
  none: 'None of the alternatives match this profile.', parsley: 'Chopped parsley',
  water: ml => ml + ' ml water', cheeseQty: '2 tablespoons fresh cheese', soyQty: '2 tablespoons soya cream',
  sauceStep: 'Toss everything with the fresh cheese or soya cream and the lemon zest.',
  soyStep: 'Toss everything with the soya cream and the lemon zest.',
  without: { 0: 'Leave to cool until lukewarm.', 11: 'Mash with a fork or blend.',
    22: 'Check that there are no bones, then mash with the olive oil.', 35: 'A quick, sugar-free snack.' },
  hint: 'Tap a food to put it in the basket. Tap it again to put it back.'
} });
Object.assign(window.DiaryI18n.fr, { market: {
  go: 'Aller au petit marché', back: 'Apporter à la cuisine', cancel: 'Revenir sans rien prendre', list: 'Recette',
  missing: 'À prendre', packed: 'Dans le panier', take: 'Prendre', undo: 'Reposer', optional: 'Facultatif', either: 'Pêche ou fraise',
  soycream: 'Crème de soja', sauce: 'Fromage frais ou crème de soja', choose: 'Choisis une option',
  none: 'Aucune des options ne correspond à ce profil.', parsley: 'Persil haché',
  water: ml => ml + " ml d'eau", cheeseQty: '2 cuillères à soupe de fromage frais', soyQty: '2 cuillères à soupe de crème de soja',
  sauceStep: 'Mélangez le tout avec le fromage frais ou la crème de soja et le zeste de citron.',
  soyStep: 'Mélangez le tout avec la crème de soja et le zeste de citron.',
  without: { 0: "Laissez refroidir jusqu'à ce que ce soit tiède.", 11: 'Écrasez à la fourchette ou mixez.',
    22: "Vérifiez qu'il n'y a pas d'arêtes, puis écrasez avec l'huile d'olive.", 35: "C'est un goûter rapide et sans sucre." },
  hint: 'Touche un aliment pour le mettre dans le panier. Touche-le à nouveau pour le reposer.'
} });

window.DiaryI18n.pt.kitchenDraft = {
  resume: 'Retomar', title: 'Continuamos de onde ficámos?', discard: 'Descartar',
  note: 'Guardei o cesto neste aparelho até ao fim do dia. Ainda não registei a refeição.'
};
window.DiaryI18n.es.kitchenDraft = {
  resume: 'Retomar', title: '¿Seguimos donde lo dejamos?', discard: 'Descartar',
  note: 'He guardado la cesta en este dispositivo hasta el final del día. Aún no he registrado la comida.'
};
window.DiaryI18n.en.kitchenDraft = {
  resume: 'Resume', title: 'Pick up where we left off?', discard: 'Discard',
  note: 'I’ve saved the basket on this device until the end of today. I haven’t logged the meal.'
};
window.DiaryI18n.fr.kitchenDraft = {
  resume: 'Reprendre', title: 'On reprend là où on en était ?', discard: 'Abandonner',
  note: 'J’ai gardé le panier sur cet appareil jusqu’à la fin de la journée. Je n’ai pas encore enregistré le repas.'
};

window.DiaryI18n.pt.replaceTrip = 'A Nuvem ainda tem uma viagem por terminar. Queres abandonar essa viagem e começar esta?';
window.DiaryI18n.es.replaceTrip = 'Nube tiene un viaje pendiente. ¿Quieres dejar ese viaje y empezar este?';
window.DiaryI18n.en.replaceTrip = 'Cloud is still on a trip. Leave that trip and start this one?';
window.DiaryI18n.fr.replaceTrip = 'Nuage a encore un trajet en cours. Veux-tu arrêter ce trajet et commencer celui-ci ?';

window.DiaryI18n.pt.rest = {
  title: 'Modo de descanso', label: 'Usar a app em silêncio', on: 'Modo de descanso ativo', off: 'Modo de descanso desligado',
  note: 'Neste aparelho, a música, a voz, o microfone e as vibrações ficam em pausa. A ilha fica mais tranquila. Ao sair, recuperas as tuas preferências.',
  hint: 'Podes escrever «Ao almoço comeu cenoura e gostou.»',
  write: 'Modo de descanso · Só por escrito. A Nuvem não dá conselhos de saúde.'
};
window.DiaryI18n.es.rest = {
  title: 'Modo descanso', label: 'Usar la aplicación en silencio', on: 'Modo descanso activado', off: 'Modo descanso desactivado',
  note: 'Se pausan la música, la voz, el micrófono y las vibraciones en este dispositivo. La isla se calma. Al salir, recuperas tus preferencias.',
  write: 'Modo descanso · Solo por escrito. Nube no da consejos de salud.'
};
window.DiaryI18n.en.rest = {
  title: 'Quiet mode', label: 'Use the app in silence', on: 'Quiet mode on', off: 'Quiet mode off',
  note: 'Music, voice, microphone and vibrations pause on this device. The island settles down. Your preferences return when you turn quiet mode off.',
  write: 'Quiet mode · Text only. Cloud does not give medical advice.'
};
window.DiaryI18n.fr.rest = {
  title: 'Mode repos', label: 'Utiliser l’application en silence', on: 'Mode repos activé', off: 'Mode repos désactivé',
  note: 'La musique, la voix, le micro et les vibrations sont en pause sur cet appareil. L’île s’apaise. Tes préférences sont rétablies à la sortie du mode repos.',
  write: 'Mode repos · Par écrit uniquement. Nuage ne donne pas de conseils médicaux.'
};

window.DiaryI18n.pt.discovery = {
  title: 'À descoberta de sabores', span: n => n + ' dias', days: 'Dias com registos', meals: 'Refeições', fresh: 'Novos sabores',
  empty: 'Ainda não há registos neste período.', familiar: 'Sabores de que gostou', liked: 'Gostou de',
  note: 'Com base nos últimos registos deste bebé. Confirma todos os ingredientes e as alternativas na receita.',
  more: 'Ver todas as primeiras vezes', less: 'Mostrar menos'
};
window.DiaryI18n.es.discovery = {
  title: 'Descubriendo sabores', span: n => n + ' días', days: 'Días con registros', meals: 'Comidas', fresh: 'Nuevos sabores',
  empty: 'Todavía no hay registros en este periodo.', familiar: 'Sabores que le gustaron', liked: 'Le gustó',
  note: 'Según los últimos registros de este bebé. Comprueba todos los ingredientes y alternativas de la receta.',
  more: 'Ver todas las primeras veces', less: 'Mostrar menos'
};
window.DiaryI18n.en.discovery = {
  title: 'Discovering flavours', span: n => n + ' days', days: 'Days logged', meals: 'Meals', fresh: 'New flavours',
  empty: 'No entries for this period yet.', familiar: 'Flavours they liked', liked: 'Liked',
  note: 'Based on this baby’s latest entries. Check all ingredients and alternatives in the recipe.',
  more: 'See all first tastes', less: 'Show less'
};
window.DiaryI18n.fr.discovery = {
  title: 'Découverte des saveurs', span: n => n + ' jours', days: 'Jours avec suivi', meals: 'Repas', fresh: 'Nouvelles saveurs',
  empty: 'Aucune entrée pour cette période.', familiar: 'Saveurs appréciées', liked: 'A aimé',
  note: 'Selon les dernières entrées de ce bébé. Vérifie tous les ingrédients et les variantes de la recette.',
  more: 'Voir toutes les premières fois', less: 'Voir moins'
};

window.DiaryI18n.pt.firstVisit = {
  title: 'Conhecer a ilha', lead: 'Toca nas placas para entrares em cada lugar. Podes voltar a este guia nas Definições.',
  explore: 'Atravessa as pontes com a Nuvem e visita o Pomar e a Horta.',
  add: 'O botão + abre a Horta. Para rever o dia, toca na pega por cima dos separadores.',
  diary: 'Na Casinha, guarda uma fotografia ou umas palavras sobre o dia.',
  progress: 'Na Árvore dos marcos, revê as primeiras provas e as datas.',
  quiet: 'A lua no topo do Hoje põe a app em silêncio.'
};
window.DiaryI18n.es.firstVisit = {
  title: 'Conocer la isla', lead: 'Toca los carteles para entrar en cada lugar. Puedes volver a esta guía en Ajustes.',
  explore: 'Cruza los puentes con Nube y visita el huerto y los frutales.',
  add: 'El botón + abre el huerto. Para revisar el día, toca el tirador sobre las pestañas.',
  diary: 'En la casita, guarda una foto o unas palabras sobre el día.',
  progress: 'En el árbol de los hitos, repasa los primeros sabores y sus fechas.',
  quiet: 'La luna de la parte superior de Hoy silencia la aplicación.'
};
window.DiaryI18n.en.firstVisit = {
  title: 'Explore the island', lead: 'Tap a sign to visit a place. You can reopen this guide in Settings.',
  explore: 'Cross the bridges with Cloud and visit the orchard and vegetable garden.',
  add: 'The + button opens the garden. Tap the handle above the tabs to review the day.',
  diary: 'In the little house, save a photo or a few words about the day.',
  progress: 'Visit the milestone tree to look back at first tastes and dates.',
  quiet: 'Tap the moon at the top of Today to mute the app.'
};
window.DiaryI18n.fr.firstVisit = {
  title: 'Découvrir l’île', lead: 'Touche un panneau pour entrer. Tu peux retrouver ce guide dans les réglages.',
  explore: 'Traverse les ponts avec Nuage pour visiter le verger et le potager.',
  add: 'Le bouton + ouvre le potager. Touche la poignée au-dessus des onglets pour revoir la journée.',
  diary: 'Dans la maisonnette, garde une photo ou quelques mots sur la journée.',
  progress: 'Dans l’arbre des étapes, retrouve les premières découvertes et leurs dates.',
  quiet: 'La lune en haut de la page du jour permet de couper le son.'
};

window.DiaryI18n.pt.rest.once = 'Não foi possível guardar a alteração. Só se aplica enquanto esta página estiver aberta.';
window.DiaryI18n.en.rest.once = 'Could not save this change. It only applies while this page is open.';
window.DiaryI18n.es.rest.once = 'No se pudo guardar el cambio. Solo se aplica mientras esta página siga abierta.';
window.DiaryI18n.fr.rest.once = 'Impossible d’enregistrer ce changement. Il ne s’applique que tant que cette page reste ouverte.';

window.DiaryI18n.pt.mealSaveFailed = 'Não foi possível guardar. As tuas escolhas continuam aqui. Liberta espaço ou permite guardar dados neste dispositivo e tenta de novo.';
window.DiaryI18n.en.mealSaveFailed = 'Could not save. Your choices are still here. Free up space or allow data storage on this device and try again.';
window.DiaryI18n.es.mealSaveFailed = 'No se ha podido guardar. Tus elecciones siguen aquí. Libera espacio o permite guardar datos en este dispositivo y vuelve a intentarlo.';
window.DiaryI18n.fr.mealSaveFailed = 'Impossible d’enregistrer. Vos choix sont toujours là. Libérez de l’espace ou autorisez le stockage sur cet appareil, puis réessayez.';

Object.assign(window.DiaryI18n.pt, {
  paymentWaiting: 'A compra ainda não está confirmada. Volta a verificar antes de pagar de novo.',
  paymentRecover: 'Já comprei · Recuperar Premium'
});
Object.assign(window.DiaryI18n.en, {
  paymentWaiting: 'Your purchase has not been confirmed yet. Check again before paying again.',
  paymentRecover: 'Already purchased? Restore Premium'
});
Object.assign(window.DiaryI18n.es, {
  paymentWaiting: 'La compra aún no está confirmada. Vuelve a comprobarla antes de pagar de nuevo.',
  paymentRecover: 'Ya he comprado · Recuperar Premium'
});
Object.assign(window.DiaryI18n.fr, {
  paymentWaiting: 'L’achat n’est pas encore confirmé. Vérifiez à nouveau avant de payer une deuxième fois.',
  paymentRecover: 'Déjà acheté ? Restaurer Premium'
});

// O exemplo é independente dos perfis. Só o percurso em PT abre a conversa.
window.DiaryI18n.pt.firstSteps = {
  question: 'Por onde queres começar?', meal: 'Registar refeições', week: 'Organizar a semana',
  example: 'Exemplo fictício', demo: 'Duas refeições numa frase',
  phrase: 'Ao almoço comeu morango e cenoura e ao lanche banana e pera.',
  split: 'Ver as duas refeições', confirm: 'Antes de guardar, a Nuvem pergunta se gostou de cada alimento e se houve alguma reação. No fim, confirmas tudo de uma vez.',
  quiet: 'Este exemplo fica fora do diário.', write: 'Escrever à Nuvem', writeHint: 'Podes juntar várias refeições numa frase.',
  manual: 'Escolher os alimentos', sample: 'Da semana para a lista', preview: 'Prévia do Premium',
  sampleNote: 'Um exemplo de três dias. Experimenta marcar o que já tens. O teu diário fica igual.',
  offer: 'Ver opções Premium', free: 'Continuar grátis', back: 'Voltar ao exemplo',
  recent: 'Retomar o dia', review: 'Ver as refeições de hoje'
};
window.DiaryI18n.en.firstSteps = {
  question: 'Where would you like to start?', meal: 'Log meals', week: 'Plan the week',
  example: 'Sample diary', demo: 'Two meals in one day',
  phrase: 'Strawberry and carrot for lunch, banana and pear for a snack.',
  split: 'See both meals', confirm: 'Choose a meal and the foods. For each food, record whether your baby liked it and whether there was a reaction.',
  quiet: 'This example stays out of your diary.', manual: 'Choose foods',
  sample: 'From meal plan to shopping list', preview: 'Premium preview',
  sampleNote: 'A three-day example. Try checking off what you have. Your diary stays the same.',
  offer: 'See Premium options', free: 'Continue for free', back: 'Back to the example',
  recent: 'Pick up where you left off', review: 'See today’s meals'
};
window.DiaryI18n.es.firstSteps = {
  question: '¿Por dónde quieres empezar?', meal: 'Registrar comidas', week: 'Organizar la semana',
  example: 'Ejemplo ficticio', demo: 'Dos comidas en un día',
  phrase: 'Fresa y zanahoria en la comida, plátano y pera en la merienda.',
  split: 'Ver las dos comidas', confirm: 'Elige la comida y los alimentos. Indica si le gustó cada uno y si hubo alguna reacción.',
  quiet: 'Este ejemplo no se guarda en el diario.', manual: 'Elegir alimentos',
  sample: 'Del plan a la lista de la compra', preview: 'Vista previa de Premium',
  sampleNote: 'Un ejemplo de tres días. Prueba a marcar lo que ya tienes. Tu diario sigue igual.',
  offer: 'Ver opciones Premium', free: 'Seguir gratis', back: 'Volver al ejemplo',
  recent: 'Retomar el día', review: 'Ver las comidas de hoy'
};
window.DiaryI18n.fr.firstSteps = {
  question: 'Par où voulez-vous commencer ?', meal: 'Noter les repas', week: 'Planifier la semaine',
  example: 'Exemple fictif', demo: 'Deux repas en une journée',
  phrase: 'Fraise et carotte au déjeuner, banane et poire au goûter.',
  split: 'Voir les deux repas', confirm: 'Choisissez le repas et les aliments. Indiquez pour chacun si votre bébé a aimé et si vous avez observé une réaction.',
  quiet: 'Cet exemple reste en dehors du journal.', manual: 'Choisir les aliments',
  sample: 'Du menu à la liste de courses', preview: 'Aperçu de Premium',
  sampleNote: 'Un exemple sur trois jours. Cochez ce que vous avez déjà. Votre journal reste inchangé.',
  offer: 'Voir les options Premium', free: 'Continuer gratuitement', back: 'Revenir à l’exemple',
  recent: 'Reprendre la journée', review: 'Voir les repas du jour'
};

window.DiaryI18n.pt.entrance = {
  title: 'A Nuvem abre a porta das nuvens e voa até à ilha', skip: 'Saltar', listen: 'Ouvir a Nuvem', sound: 'Ativar som', mute: 'Silenciar'
};
window.DiaryI18n.en.entrance = {
  title: 'The cloud opens the cloud gate and flies to the island', skip: 'Skip', sound: 'Sound on', mute: 'Mute'
};
window.DiaryI18n.es.entrance = {
  title: 'La Nube abre la puerta de las nubes y vuela hasta la isla', skip: 'Saltar', sound: 'Activar sonido', mute: 'Silenciar'
};
window.DiaryI18n.fr.entrance = {
  title: 'Le Nuage ouvre la porte des nuages et s’envole vers l’île', skip: 'Passer', sound: 'Activer le son', mute: 'Couper le son'
};

// Privacidade e acesso por prazo fixo.
Object.assign(window.DiaryI18n.pt, {
  "obQ3Hint": "Podes usar uma alcunha ou deixar os dois campos em branco. Só guardamos estes dados neste navegador quando terminares a configuração.",
  "obPrivacy": "Podes usar o diário sem conta. Exporta uma cópia privada antes de mudar de aparelho.",
  "profHint": "Perfil opcional. As preferências ficam neste navegador e ajudam a organizar o plano.",
  "accLead": "A conta da loja serve para verificar o Premium e gerir as novidades. O diário mantém-se neste dispositivo.",
  "accStepLead": "A conta é opcional. Serve para verificar o Premium. Para levares o diário contigo, exporta uma cópia.",
  "dataNote": "Os registos ficam neste navegador. Se partilhares o dispositivo, outras pessoas podem vê-los. Exporta uma cópia privada antes de mudar de aparelho.",
  "journalHint": "Escreve ou grava como correu o dia. Guarda os teus ficheiros num lugar privado.",
  "backupLead": "Exporta o diário para levares também as fotos e as gravações. Protege o ficheiro.",
  "accBuyHint": "Usa a mesma conta na app e na loja. Se já pagaste, recupera o Premium sem comprar de novo.",
  "nvPrivacy": "A Nuvem é uma companhia virtual. Só usamos ditado local. Também podes escrever. Desabafar é sempre gratuito.",
  "privacyV2": {
    "notebook": "O Caderno fica neste dispositivo. Desligar a memória mantém as lembranças anteriores. Apaga-as aqui quando quiseres. Esquecer uma recusa mantém a refeição no diário.",
    "oldCopy": "Recuperar substitui os perfis e registos neste dispositivo. Guarda primeiro uma cópia local. O ficheiro da conta não tem palavra-passe.",
    "remove": "Apagar remove o conteúdo da cópia na conta. Fica uma marca aleatória sem dados do diário para bloquear envios antigos. O diário neste aparelho mantém-se.",
    "welcome": "Para adultos. Antes de começares, confirma que podes registar os dados do bebé. O diário fica neste navegador, mesmo depois de saíres da conta.",
    "health": "Confirmo que posso representar este bebé e autorizo expressamente o registo local de reações, restrições, eczema e prematuridade para organizar o diário, adaptar sugestões e criar lembretes.",
    "withdraw": "A autorização é opcional. Se a retirares no Perfil, param os novos registos de saúde e as sugestões baseadas nesses dados. Os anteriores ficam no diário e nas cópias que fizeres. As restrições continuam assinaladas até as removeres.",
      "unfinished": "Ficou um nome ou uma data de nascimento de uma configuração anterior. Queres retomar ou apagar apenas esses dois campos?",
      "resume": "Retomar a configuração",
      "discard": "Apagar nome e data",
      "discardConfirm": "Apagar o nome e a data de nascimento deste perfil? Os outros registos ficam no diário.",
      "omit": "Voltar e deixar o nome e a data em branco",
      "previous": "O que fazemos com o Caderno deste aparelho?",
      "visible": "Se o mantiveres, quem usar o aparelho poderá ver o nome da Nuvem e os estados de espírito guardados. Se o Caderno for de outra pessoa, cancela e pede-lhe que o reveja.",
      "keep": "É o meu Caderno. Quero mantê-lo em pausa.",
      "forget": "Apagar o Caderno ao substituir o diário. Não posso desfazer esta ação.",
      "hold": "As sugestões de alimentos e receitas estão em pausa. Os avisos das restrições guardadas continuam visíveis.",
    "declined": "Não guardámos esta alteração. Podes usar o diário sem estes dados.",
    "paused": "Não enviamos novas cópias do diário para a loja. Podes recuperar ou apagar uma cópia anterior.",
    "recover": "Procurar cópia anterior",
    "absent": "Esta conta não tem uma cópia do diário.",
    "purchase": "O prazo começa quando a loja processa a encomenda paga. Os planos não se somam. Verificamos o acesso antes de abrir a loja.",
    "login": "Entrar para verificar o acesso",
    "checking": "A verificar o acesso…",
    "recent": "Abriste a loja há pouco. Antes de repetir, verifica a encomenda e recupera o Premium.",
    "days": n => n + ' dias'
  },
  "nvCdRemember": "Autorizo a memória pessoal da Nuvem neste dispositivo",
  "nvCdRememberOff": "Se ligares, autorizas expressamente que guarde aqui dias, temas e como te sentiste para personalizar a conversa. Podes apagar ou desligar. Desabafar é gratuito.",
  "nvCdRememberOn": "Posso recordar dias, temas e como te sentiste. Desligar impede novas memórias pessoais e pausa as preferências familiares. Para apagar, escolhe Esquecer tudo."
});
Object.assign(window.DiaryI18n.es, {
  "obQ3Hint": "Puedes usar un apodo o dejar los dos campos en blanco. Solo se guardan en este navegador al finalizar la configuración.",
  "obPrivacy": "Puedes usar el diario sin cuenta. Exporta una copia privada antes de cambiar de dispositivo.",
  "profHint": "Perfil opcional. Las preferencias se guardan en este navegador y ayudan a organizar el plan.",
  "accLead": "Usa la cuenta de la tienda para comprobar Premium y gestionar novedades. El diario se queda en este dispositivo.",
  "accStepLead": "La cuenta es opcional y permite verificar Premium. Exporta una copia para llevarte el diario.",
  "dataNote": "Los registros quedan en este navegador. Quien use el dispositivo podría verlos. Exporta una copia privada antes de cambiar de dispositivo.",
  "journalHint": "Escribe o graba cómo fue el día. Guarda tus archivos en privado.",
  "backupLead": "Exporta el diario con las fotos y grabaciones. Protege el archivo.",
  "accBuyHint": "Usa la misma cuenta en la aplicación y la tienda. Si ya pagaste, recupera Premium sin volver a comprar.",
  "nvPrivacy": "La Nube es una compañía virtual. Solo usamos dictado local. También puedes escribir.",
  "privacyV2": {
    "notebook": "El Cuaderno se queda en este dispositivo. Desactivar la memoria conserva los recuerdos anteriores. Bórralos aquí. Olvidar un rechazo mantiene la comida en el diario.",
    "oldCopy": "Recuperar sustituye los perfiles y registros de este dispositivo. Guarda antes una copia local. El archivo de la cuenta no lleva contraseña.",
    "remove": "Se borra el contenido de la copia en la cuenta. Queda una marca aleatoria sin datos del diario para bloquear envíos antiguos. Se conserva el diario local.",
    "welcome": "Para adultos. Antes de empezar, comprueba que puedes registrar los datos del bebé. El diario queda en este navegador incluso al cerrar sesión.",
    "health": "Confirmo que puedo representar a este bebé y autorizo expresamente el registro local de reacciones, restricciones, eccema y prematuridad para organizar el diario, adaptar sugerencias y crear recordatorios.",
    "withdraw": "El permiso es opcional. Si lo retiras en el perfil, se detienen los nuevos registros de salud y las sugerencias basadas en ellos. Los anteriores se conservan en el diario y en las copias que hagas. Las restricciones se siguen indicando hasta que las elimines.",
      "unfinished": "Queda un nombre o una fecha de nacimiento de una configuración anterior. ¿Quieres continuar o borrar solo esos dos campos?",
      "resume": "Continuar la configuración",
      "discard": "Borrar nombre y fecha",
      "discardConfirm": "¿Borrar el nombre y la fecha de nacimiento de este perfil? Los demás registros seguirán en el diario.",
      "omit": "Volver y dejar en blanco el nombre y la fecha",
      "previous": "¿Qué hacemos con el Cuaderno de este dispositivo?",
      "visible": "Si lo conservas, quien use el dispositivo podrá ver el nombre de Nube y los estados de ánimo guardados. Si es de otra persona, cancela y pídele que lo revise.",
      "keep": "Es mi Cuaderno. Quiero mantenerlo en pausa.",
      "forget": "Borrar el Cuaderno al sustituir el diario. No podré deshacerlo.",
      "hold": "Las sugerencias de alimentos y recetas están en pausa. Los avisos de las restricciones guardadas siguen visibles.",
    "declined": "No se ha guardado el cambio. Puedes usar el diario sin estos datos.",
    "paused": "No enviamos nuevas copias del diario a la tienda. Puedes recuperar o borrar una copia anterior.",
    "recover": "Buscar copia anterior",
    "absent": "Esta cuenta no tiene copia del diario.",
    "purchase": "El plazo empieza al procesarse el pedido pagado. Los planes no se acumulan. Comprobamos tu acceso antes de abrir la tienda.",
    "login": "Entrar para comprobar el acceso",
    "checking": "Comprobando el acceso…",
    "recent": "Acabas de abrir la tienda. Comprueba el pedido y recupera Premium antes de repetir.",
    "days": n => n + ' días'
  }
});
Object.assign(window.DiaryI18n.en, {
  "obQ3Hint": "Use a nickname or leave both fields blank. We only save these details in this browser when you finish setting up.",
  "obPrivacy": "No account needed. Export a private backup before changing devices.",
  "profHint": "Optional profile. Preferences stay in this browser and help organise your plan.",
  "accLead": "Use your shop account to verify Premium and manage emails. Your diary stays on this device.",
  "accStepLead": "An optional account lets you verify Premium. Export a backup to take your diary with you.",
  "dataNote": "Entries stay in this browser. Others using the device may see them. Export a private backup before switching devices.",
  "journalHint": "Write or record how the day went. Keep your files private.",
  "backupLead": "Export your diary with photos and recordings. Keep the file safe.",
  "accBuyHint": "Use the same account in the app and shop. If you have paid, restore Premium without buying again.",
  "nvPrivacy": "Nuvem is a virtual companion. Dictation is local only. You can also type.",
  "privacyV2": {
    "notebook": "The Notebook stays on this device. Turning memory off keeps older memories. You can erase them here. Forgetting a refusal keeps the meal in the diary.",
    "oldCopy": "Restoring replaces the profiles and entries on this device. Save a local copy first. The account file has no password.",
    "remove": "Deleting removes the contents of the account copy. A random marker without diary data blocks stale uploads. The local diary stays on the device.",
    "welcome": "For adults. Make sure you can record the baby’s details. The diary stays in this browser even after you sign out.",
    "health": "I can represent this baby and explicitly consent to recording reactions, restrictions, eczema and prematurity on this device for the diary, personalised suggestions and reminders.",
    "withdraw": "Permission is optional. Withdrawing it in the profile stops new health entries and suggestions based on this data. Past entries stay in the journal and backups you make. Restrictions remain flagged until removed.",
      "unfinished": "A name or date of birth was saved during an earlier setup. Would you like to continue or delete just those two fields?",
      "resume": "Resume setup",
      "discard": "Delete name and date",
      "discardConfirm": "Delete this profile’s name and date of birth? All other entries will stay in the journal.",
      "omit": "Go back and leave the name and date blank",
      "previous": "What should happen to the notebook on this device?",
      "visible": "If you keep it, anyone using this device can see Cloud’s name and saved moods. If the notebook belongs to someone else, cancel and ask them to review it.",
      "keep": "This is my notebook. Keep it paused.",
      "forget": "Delete the notebook when replacing the journal. I can’t undo this.",
      "hold": "Food and recipe suggestions are paused. Warnings for saved restrictions are still visible.",
    "declined": "Change not saved. You can use the diary without these details.",
    "paused": "We no longer send diary backups to the shop. You can restore or delete an earlier copy.",
    "recover": "Find earlier backup",
    "absent": "No diary backup in this account.",
    "purchase": "Access runs from the paid order’s processing date. Plans do not stack. We check access before opening the shop.",
    "login": "Sign in to check access",
    "checking": "Checking access…",
    "recent": "You just opened the shop. Check your order and restore Premium before trying again.",
    "days": n => n + ' days'
  }
});
Object.assign(window.DiaryI18n.fr, {
  "obQ3Hint": "Tu peux utiliser un surnom ou laisser les deux champs vides. Ces données ne sont enregistrées dans ce navigateur qu’à la fin de la configuration.",
  "obPrivacy": "Aucun compte requis. Exporte une copie privée avant de changer d’appareil.",
  "profHint": "Profil facultatif. Les préférences restent dans ce navigateur et aident à organiser le programme.",
  "accLead": "Utilise ton compte de la boutique pour vérifier Premium et gérer les actualités. Ton journal reste sur cet appareil.",
  "accStepLead": "Le compte est facultatif et sert à vérifier Premium. Exporte une copie pour emporter ton journal.",
  "dataNote": "Les données restent dans ce navigateur. Les autres personnes sur cet appareil peuvent les voir. Exporte une copie privée avant de changer d’appareil.",
  "journalHint": "Écris ou enregistre ta journée. Garde tes fichiers en lieu sûr.",
  "backupLead": "Exporte ton journal avec les photos et les enregistrements. Protège le fichier.",
  "accBuyHint": "Utilise le même compte ici et en boutique. Si tu as déjà payé, restaure Premium sans racheter.",
  "nvPrivacy": "Nuvem est une compagnie virtuelle. La dictée est locale. Tu peux aussi écrire.",
  "privacyV2": {
    "notebook": "Le Carnet reste sur cet appareil. Désactiver la mémoire conserve les souvenirs. Tu peux les effacer ici. Oublier un refus conserve le repas dans le journal.",
    "oldCopy": "La restauration remplace les profils et les données de cet appareil. Fais une copie locale avant. Le fichier du compte n’a pas de mot de passe.",
    "remove": "Le contenu de la copie du compte est supprimé. Un code aléatoire sans données bloque les anciens envois. Le journal local est conservé.",
    "welcome": "Pour les adultes. Vérifie que tu peux enregistrer les données du bébé. Le journal reste dans ce navigateur même après déconnexion.",
    "health": "Je peux représenter ce bébé et j’autorise expressément l’enregistrement local des réactions, restrictions, de l’eczéma et de la prématurité pour le journal, les suggestions personnalisées et les rappels.",
    "withdraw": "Ton accord est facultatif. Si tu le retires dans le profil, les nouvelles entrées de santé et les suggestions fondées sur ces données s’arrêtent. Les anciennes entrées restent dans le journal et les sauvegardes. Les restrictions restent signalées jusqu’à leur suppression.",
      "unfinished": "Un prénom ou une date de naissance a été enregistré lors d’une configuration précédente. Veux-tu reprendre ou effacer uniquement ces deux champs ?",
      "resume": "Reprendre la configuration",
      "discard": "Effacer le prénom et la date",
      "discardConfirm": "Effacer le prénom et la date de naissance de ce profil ? Les autres entrées resteront dans le journal.",
      "omit": "Revenir et laisser le prénom et la date vides",
      "previous": "Que faire du carnet de cet appareil ?",
      "visible": "Si tu le gardes, toute personne qui utilise cet appareil pourra voir le nom de Nuage et les humeurs enregistrées. Si le carnet appartient à une autre personne, annule et demande-lui de le vérifier.",
      "keep": "C’est mon carnet. Je veux le garder en pause.",
      "forget": "Effacer le carnet lors du remplacement du journal. Cette action est définitive.",
      "hold": "Les suggestions d’aliments et de recettes sont en pause. Les alertes liées aux restrictions enregistrées restent visibles.",
    "declined": "Modification non enregistrée. Tu peux utiliser le journal sans ces informations.",
    "paused": "Nous n’envoyons plus de copies du journal à la boutique. Tu peux restaurer ou supprimer une ancienne copie.",
    "recover": "Rechercher une ancienne copie",
    "absent": "Aucune copie dans ce compte.",
    "purchase": "La durée commence au traitement de la commande payée. Les durées ne se cumulent pas. Nous vérifions ton accès avant d’ouvrir la boutique.",
    "login": "Se connecter pour vérifier l’accès",
    "checking": "Vérification de l’accès…",
    "recent": "Tu viens d’ouvrir la boutique. Vérifie la commande et restaure Premium avant de réessayer.",
    "days": n => n + ' jours'
  }
});

// Quantidade opcional no registo, independente da preferência pelo alimento.
Object.assign(window.DiaryI18n.pt, {
  amountShort: 'Quantidade', amountOptional: 'Quantidade (opcional)',
  amountLabels: { taste: 'Só provou', little: 'Comeu pouco', part: 'Comeu uma parte', all: 'Comeu tudo' }
});
Object.assign(window.DiaryI18n.en, {
  amountShort: 'Amount', amountOptional: 'Amount (optional)',
  amountLabels: { taste: 'Just tasted it', little: 'Ate a little', part: 'Ate some', all: 'Ate it all' }
});
Object.assign(window.DiaryI18n.es, {
  amountShort: 'Cantidad', amountOptional: 'Cantidad (opcional)',
  amountLabels: { taste: 'Solo lo probó', little: 'Comió poco', part: 'Comió una parte', all: 'Comió todo' }
});
Object.assign(window.DiaryI18n.fr, {
  amountShort: 'Quantité', amountOptional: 'Quantité (facultative)',
  amountLabels: { taste: 'A juste goûté', little: 'A peu mangé', part: 'A mangé une partie', all: 'A tout mangé' }
});

window.DiaryI18n.pt.handoff = {
  short:'Família', title:'Resumo para a família', pick:'Que refeições queres incluir?', empty:'Ainda não há refeições neste dia. Podes deixar um recado.',
  info:'As notas do diário e as conversas ficam de fora. O recado desaparece ao fechar.',
  health:'Incluir informação sobre reações', omitted:'Reações não incluídas', possible:'Possível reação assinalada', unknown:'Reação por confirmar', clear:'Sem reação indicada',
  note:'Recado', placeholder:'Ex. A sopa ficou no frigorífico.', preview:'Rever resumo', review:'É isto que queres partilhar?', edit:'Alterar',
  share:'Partilhar', copy:'Copiar', copied:'Resumo copiado.', select:'Selecionar texto', manual:'Usa o menu do telemóvel para copiar.', failed:'Não foi possível partilhar. Podes copiar o texto.'
};
window.DiaryI18n.en.handoff = {
  short:'Family', title:'Family summary', pick:'Which meals would you like to include?', empty:'No meals logged for this day yet. You can leave a message.',
  info:'Diary notes and conversations stay private. Your message disappears when you close this screen.',
  health:'Include reaction details', omitted:'Reactions not included', possible:'Possible reaction reported', unknown:'Reaction not confirmed', clear:'No reaction reported',
  note:'Message', placeholder:'E.g. The soup is in the fridge.', preview:'Review summary', review:'Is this what you want to share?', edit:'Edit',
  share:'Share', copy:'Copy', copied:'Summary copied.', select:'Select text', manual:'Use your phone’s menu to copy.', failed:'Couldn’t share. You can copy the text.'
};
window.DiaryI18n.es.handoff = {
  short:'Familia', title:'Resumen para la familia', pick:'¿Qué comidas quieres incluir?', empty:'Aún no hay comidas para este día. Puedes dejar un mensaje.',
  info:'Las notas del diario y las conversaciones quedan fuera. El mensaje se borra al cerrar.',
  health:'Incluir información sobre reacciones', omitted:'Reacciones no incluidas', possible:'Posible reacción señalada', unknown:'Reacción sin confirmar', clear:'Sin reacción indicada',
  note:'Mensaje', placeholder:'Ej. La sopa está en la nevera.', preview:'Revisar resumen', review:'¿Es esto lo que quieres compartir?', edit:'Editar',
  share:'Compartir', copy:'Copiar', copied:'Resumen copiado.', select:'Seleccionar texto', manual:'Usa el menú del móvil para copiar.', failed:'No se pudo compartir. Puedes copiar el texto.'
};
window.DiaryI18n.fr.handoff = {
  short:'Famille', title:'Résumé pour la famille', pick:'Quels repas veux-tu inclure ?', empty:'Aucun repas enregistré pour cette journée. Tu peux laisser un message.',
  info:'Les notes du journal et les conversations restent privées. Le message disparaît à la fermeture.',
  health:'Inclure les informations sur les réactions', omitted:'Réactions non incluses', possible:'Réaction possible signalée', unknown:'Réaction à confirmer', clear:'Aucune réaction signalée',
  note:'Message', placeholder:'Ex. La soupe est au frigo.', preview:'Relire le résumé', review:'Est-ce bien ce que tu veux partager ?', edit:'Modifier',
  share:'Partager', copy:'Copier', copied:'Résumé copié.', select:'Sélectionner le texte', manual:'Utilise le menu du téléphone pour copier.', failed:'Partage impossible. Tu peux copier le texte.'
};

window.DiaryI18n.pt.sleep = {
  short:'Sono', title:'Diário de sono', today:'Hoje', add:'Registar sono', empty:'Ainda sem registos neste dia.',
  hint:'Cada período conta para o dia em que o bebé acordou.', total:'Sono registado', history:'Outros dias', more:'Ver mais dias',
  start:'Adormeceu', end:'Acordou', date:'Data', time:'Hora', night:'Noite', nap:'Sesta', earlier:'Dia anterior', later:'Dia seguinte',
  form:'Quando dormiu?', edit:'Corrigir', review:'Rever', check:'Está tudo certo?', save:'Guardar', saved:'Sono guardado.', undone:'Alteração desfeita.', undo:'Desfazer',
  remove:'Apagar', removed:'Registo apagado.', confirm:'Apagar este registo de sono?', all:'Apagar todo o sono', clear:'Apagar todos os registos de sono deste bebé e retirar a autorização? As cópias em ficheiro ficam como estão.',
  invalid:'Confirma as datas e as horas. O despertar tem de ser posterior ao início.', future:'Só podes registar um período que já terminou.',
  ambiguous:'Esta hora repete-se na mudança da hora. Escolhe uma hora sem ambiguidade.', long:'Regista até 24 horas de cada vez.',
  duplicate:'Esse período já está no diário.', overlap:'Já há um registo durante esse período. Podes corrigi-lo no diário.',
  zone:'O fuso horário mudou. Para corrigir as horas, volta a usar o fuso do registo original.',
  allow:'Autorizo guardar o sono deste bebé neste dispositivo e nas cópias que eu exportar.',
  shared:'Quem usar este diário pode ver os registos, mesmo sem iniciar sessão.', authorize:'Assinala a autorização antes de guardar.',
  stop:'Retirar autorização', stopped:'Autorização retirada. Os registos anteriores continuam disponíveis.',
  local:'Dados e privacidade', stored:'O sono fica neste dispositivo e nas cópias que exportares. Retirar a autorização impede novos registos e a consulta pela Nuvem.',
  replace:'A recuperação substitui também os registos de sono e limpa as preferências familiares. Exporta primeiro uma cópia do diário.',
  protect:'A cópia da conta não inclui o sono. Para evitar perdas, exporta o diário antes de o substituir.',
  backup:'A cópia em ficheiro inclui o sono e exclui autorizações e memória familiar.',
  memory:'Memória familiar', personalise:'O que ajuda a adormecer?', greeting:'Como queres que a Nuvem te receba?',
  options:{none:'Sem preferência',story:'Uma história',song:'Uma canção',hug:'Um abraço',light:'Luz suave',you:'Perguntar como estou',night:'Perguntar pela noite'},
  recall:'Quando eu perguntar, a Nuvem pode consultar o sono deste bebé e somar os períodos do dia.',
  remember:'Autorizo a Nuvem a usar estas escolhas neste perfil, só neste dispositivo.',
  scope:'Esta escolha é independente do Caderno pessoal. Quem usar o perfil pode ver as preferências. Só guardamos as opções que selecionares, sem conversas.',
  savePrefs:'Guardar preferências', prefSaved:'Preferências guardadas.', choose:'Escolhe pelo menos uma opção para guardar.', agree:'Confirma que autorizas a memória familiar.',
  pause:'Pausar', paused:'Em pausa', active:'Ativa', off:'Desligada', forget:'Esquecer preferências', forgotten:'Preferências apagadas.',
  sure:'Esquecer as preferências deste bebé? O diário fica como está.', note:'Podes conversar com a Nuvem em português de Portugal e em castelhano.'
};
window.DiaryI18n.en.sleep = {
  short:'Sleep', title:'Sleep diary', today:'Today', add:'Log sleep', empty:'No sleep logged for this day yet.',
  hint:'Sleep counts towards the day your baby woke up.', total:'Sleep logged', history:'Other days', more:'Show more days',
  start:'Fell asleep', end:'Woke up', date:'Date', time:'Time', night:'Night', nap:'Nap', earlier:'Previous day', later:'Next day',
  form:'When did your baby sleep?', edit:'Edit', review:'Review', check:'Does everything look right?', save:'Save', saved:'Sleep saved.', undone:'Change undone.', undo:'Undo',
  remove:'Delete', removed:'Entry deleted.', confirm:'Delete this sleep entry?', all:'Delete all sleep entries', clear:'Delete all sleep entries for this baby and withdraw consent? Backups you’ve exported will stay as they are.',
  invalid:'Check the dates and times. Wake-up time must be after your baby fell asleep.', future:'You can only log sleep after your baby wakes up.',
  ambiguous:'This time occurs twice when the clocks go back. Choose a time that occurs only once.', long:'Log up to 24 hours at a time.',
  duplicate:'This entry is already in the diary.', overlap:'There’s already an entry for part of this time. You can edit it in the diary.',
  zone:'Your time zone has changed. Switch back to the original time zone to edit this entry.',
  allow:'I agree to save this baby’s sleep on this device and in backups I export.',
  shared:'Anyone who uses this diary can see the entries, even without signing in.', authorize:'Tick the consent box before saving.',
  stop:'Withdraw consent', stopped:'Consent withdrawn. You can still see earlier entries.',
  local:'Data and privacy', stored:'Sleep stays on this device and in backups you export. If you withdraw consent, you can’t add new entries and Cloud can’t read them.',
  replace:'Restoring a backup also replaces sleep entries and clears family preferences. Export a diary backup first.',
  protect:'Your account backup doesn’t include sleep. Export your diary before replacing it to keep your entries.',
  backup:'The backup file includes sleep entries. It excludes consent settings and family memory.',
  memory:'Family memory', personalise:'What helps your baby fall asleep?', greeting:'How would you like Cloud to greet you?',
  options:{none:'No preference',story:'A story',song:'A song',hug:'A cuddle',light:'Soft light',you:'Ask how I am',night:'Ask how the night went'},
  recall:'When I ask, Cloud can check this baby’s sleep and add up the day’s sleep periods.',
  remember:'I agree that Cloud can use these choices for this profile on this device only.',
  scope:'This is separate from your personal Notebook. Anyone using this profile can see your preferences. Family memory saves only the options you choose. It never saves conversations.',
  savePrefs:'Save preferences', prefSaved:'Preferences saved.', choose:'Choose at least one option to save.', agree:'Confirm your consent to family memory.',
  pause:'Pause', paused:'Paused', active:'On', off:'Off', forget:'Forget preferences', forgotten:'Preferences deleted.',
  sure:'Forget this baby’s preferences? The diary will stay as it is.', note:'You can talk to Cloud in European Portuguese or Spanish.'
};
window.DiaryI18n.es.sleep = {
  short:'Sueño', title:'Diario de sueño', today:'Hoy', add:'Registrar sueño', empty:'Aún no hay registros de este día.',
  hint:'Cada periodo cuenta para el día en que se despertó tu bebé.', total:'Sueño registrado', history:'Otros días', more:'Ver más días',
  start:'Se durmió', end:'Se despertó', date:'Fecha', time:'Hora', night:'Noche', nap:'Siesta', earlier:'Día anterior', later:'Día siguiente',
  form:'¿Cuándo durmió?', edit:'Corregir', review:'Revisar', check:'¿Está todo bien?', save:'Guardar', saved:'Sueño guardado.', undone:'Cambio deshecho.', undo:'Deshacer',
  remove:'Borrar', removed:'Registro borrado.', confirm:'¿Borrar este registro de sueño?', all:'Borrar todo el sueño', clear:'¿Borrar todos los registros de sueño de este bebé y retirar el permiso? Las copias que exportaste se mantendrán intactas.',
  invalid:'Revisa las fechas y las horas. El bebé debe haberse despertado después de dormirse.', future:'Solo puedes registrar un periodo que ya haya terminado.',
  ambiguous:'Esta hora se repite con el cambio de hora. Elige una que solo ocurra una vez.', long:'Puedes registrar hasta 24 horas cada vez.',
  duplicate:'Ese periodo ya está en el diario.', overlap:'Ya hay un registro en ese intervalo. Puedes corregirlo en el diario.',
  zone:'Ha cambiado la zona horaria. Vuelve a la zona original para corregir las horas.',
  allow:'Autorizo que se guarde el sueño de este bebé en este dispositivo y en las copias que exporte.',
  shared:'Quien use este diario podrá ver los registros incluso sin iniciar sesión.', authorize:'Marca la casilla de autorización antes de guardar.',
  stop:'Retirar el permiso', stopped:'Permiso retirado. Puedes seguir viendo los registros anteriores.',
  local:'Datos y privacidad', stored:'El sueño se guarda en este dispositivo y en las copias que exportes. Si retiras el permiso, no podrás añadir registros y Nube no podrá consultarlos.',
  replace:'Al restaurar una copia también se sustituyen los registros de sueño y se borran las preferencias familiares. Exporta antes una copia del diario.',
  protect:'La copia de tu cuenta no incluye el sueño. Para conservar los registros, exporta el diario antes de sustituirlo.',
  backup:'El archivo de copia incluye el sueño. Los permisos y la memoria familiar quedan fuera.',
  memory:'Memoria familiar', personalise:'¿Qué ayuda a tu bebé a dormirse?', greeting:'¿Cómo quieres que te reciba Nube?',
  options:{none:'Sin preferencia',story:'Un cuento',song:'Una canción',hug:'Un abrazo',light:'Luz suave',you:'Preguntarme cómo estoy',night:'Preguntarme qué tal fue la noche'},
  recall:'Cuando se lo pida, Nube podrá consultar el sueño de este bebé y sumar los periodos del día.',
  remember:'Autorizo a Nube a usar estas opciones en este perfil, solo en este dispositivo.',
  scope:'Esta opción es independiente del Cuaderno personal. Quien use el perfil podrá ver las preferencias. Solo guardamos las opciones que elijas. Las conversaciones no se guardan.',
  savePrefs:'Guardar preferencias', prefSaved:'Preferencias guardadas.', choose:'Elige al menos una opción para guardar.', agree:'Confirma que autorizas la memoria familiar.',
  pause:'Pausar', paused:'En pausa', active:'Activa', off:'Desactivada', forget:'Olvidar preferencias', forgotten:'Preferencias borradas.',
  sure:'¿Olvidar las preferencias de este bebé? El diario seguirá igual.', note:'También puedes escribir a Nube en castellano. Este chat no consulta las preferencias ni el diario.'
};
window.DiaryI18n.fr.sleep = {
  short:'Sommeil', title:'Journal du sommeil', today:'Aujourd’hui', add:'Noter le sommeil', empty:'Rien de noté pour ce jour.',
  hint:'Chaque période compte pour le jour où bébé s’est réveillé.', total:'Sommeil enregistré', history:'Autres jours', more:'Voir plus de jours',
  start:'Endormissement', end:'Réveil', date:'Date', time:'Heure', night:'Nuit', nap:'Sieste', earlier:'Jour précédent', later:'Jour suivant',
  form:'Quand bébé a-t-il dormi ?', edit:'Corriger', review:'Vérifier', check:'Tout est correct ?', save:'Enregistrer', saved:'Sommeil enregistré.', undone:'Modification annulée.', undo:'Annuler',
  remove:'Supprimer', removed:'Entrée supprimée.', confirm:'Supprimer cette période de sommeil ?', all:'Effacer tout le sommeil', clear:'Effacer toutes les périodes de sommeil de ce bébé et retirer ton accord ? Les copies déjà exportées resteront intactes.',
  invalid:'Vérifie les dates et les heures. Le réveil doit avoir lieu après l’endormissement.', future:'Tu peux seulement noter une période déjà terminée.',
  ambiguous:'Cette heure se répète lors du changement d’heure. Choisis une heure qui ne se répète pas.', long:'Tu peux noter jusqu’à 24 heures à la fois.',
  duplicate:'Cette période figure déjà dans le journal.', overlap:'Une période couvre déjà une partie de cet horaire. Tu peux la corriger dans le journal.',
  zone:'Le fuseau horaire a changé. Reviens au fuseau d’origine pour corriger les heures.',
  allow:'J’autorise l’enregistrement du sommeil de ce bébé sur cet appareil et dans les copies que j’exporte.',
  shared:'Toute personne qui utilise ce journal peut voir les entrées, même sans se connecter.', authorize:'Coche la case pour donner ton accord avant d’enregistrer.',
  stop:'Retirer mon accord', stopped:'Accord retiré. Tu peux toujours voir les anciennes entrées.',
  local:'Données et confidentialité', stored:'Le sommeil reste sur cet appareil et dans les copies que tu exportes. Si tu retires ton accord, tu ne pourras plus ajouter d’entrées et Nuage ne pourra plus les consulter.',
  replace:'La restauration remplace aussi les périodes de sommeil et efface les préférences familiales. Exporte d’abord une copie du journal.',
  protect:'La copie du compte ne contient pas le sommeil. Pour garder ces données, exporte le journal avant de le remplacer.',
  backup:'Le fichier de sauvegarde inclut le sommeil. Les autorisations et la mémoire familiale en sont exclues.',
  memory:'Mémoire familiale', personalise:'Qu’est-ce qui aide bébé à s’endormir ?', greeting:'Comment veux-tu que Nuage t’accueille ?',
  options:{none:'Sans préférence',story:'Une histoire',song:'Une chanson',hug:'Un câlin',light:'Une lumière douce',you:'Me demander comment je vais',night:'Me demander comment s’est passée la nuit'},
  recall:'À ma demande, Nuage peut consulter le sommeil de ce bébé et calculer le total de la journée.',
  remember:'J’autorise Nuage à utiliser ces choix pour ce profil, uniquement sur cet appareil.',
  scope:'Ce choix est indépendant du Carnet personnel. Toute personne qui utilise ce profil peut voir les préférences. La mémoire familiale enregistre uniquement tes choix. Elle ne garde aucune conversation.',
  savePrefs:'Enregistrer mes choix', prefSaved:'Préférences enregistrées.', choose:'Choisis au moins une option à enregistrer.', agree:'Confirme ton accord pour la mémoire familiale.',
  pause:'Mettre en pause', paused:'En pause', active:'Activée', off:'Désactivée', forget:'Oublier mes choix', forgotten:'Préférences effacées.',
  sure:'Oublier les préférences de ce bébé ? Le journal restera intact.', note:'Tu peux parler avec Nuage en portugais du Portugal ou en espagnol.'
};

// O Caderno continua acessível quando o idioma muda. A conversa e os novos pedidos são em PT-PT.
Object.assign(window.DiaryI18n.es, {
  nvCdTitle: 'El cuaderno de Nube', nvCdSettings: 'Nube', nvCdLead: 'Consulta, corrige o borra los recuerdos de Nube.',
  nvCdRemember: 'Permitir que Nube me recuerde',
  nvCdRememberOn: 'Puedo recordar los días, los temas y cómo te sentiste. Desactivar la memoria impide guardar nuevos recuerdos personales y pausa las preferencias familiares. Para borrar los recuerdos, elige «Olvidar todo».',
  nvCdRememberOff: 'Si la activas, autorizas expresamente que guarde en este dispositivo los días, los temas y cómo te sentiste para personalizar la conversación. Puedes borrar los recuerdos o desactivar la memoria.',
  nvNameLabel: 'Nombre de Nube', nvCdName: 'Mi nombre', nvCdNameIs: n => 'Me llamas ' + n + '.', nvCdNameNone: 'Aún no me has puesto nombre.',
  nvCdMoods: 'Cómo te has sentido', nvCdMoodsNone: 'Aún no me has contado cómo te sientes.', nvCdTalkedDay: 'Hablamos un rato.',
  nvCdFoods: 'Lo que el bebé rechazó', nvCdFoodsNote: 'La comida sigue en el diario del bebé. Aquí eliges si la menciono.', nvCdFoodsNone: 'No recuerdo ningún rechazo.',
  nvCdDays: 'Desde que nos conocemos', nvCdMet: d => 'Nos conocimos el ' + d + '.', nvCdTalked: n => 'Hablamos ' + (n === 1 ? 'un día' : n + ' días') + ' el último mes.',
  nvCdStreak: n => n + ' días seguidos.', nvCdDaysNone: 'Aún nos estamos conociendo.',
  nvCdNotes: 'Mis notas (prueba con IA)', nvCdNotesNote: 'Lo que guardé de las conversaciones con IA.',
  nvCdToday: 'Hoy', nvCdYesterday: 'Ayer', nvCdFix: 'Corregir', nvCdForget: 'Olvidar', nvCdSave: 'Guardar',
  nvCdAll: 'Olvidar todo', nvCdAllAsk: '¿Borrar los recuerdos personales y las preferencias familiares de todos los bebés? Los diarios se conservarán.', nvCdAllYes: 'Sí, olvidar todo',
  nvCdPrivacy: 'El cuaderno queda fuera de la copia de la cuenta. En la prueba con IA, si activas la memoria, se pueden enviar notas y conversaciones a Anthropic. Olvidar un rechazo conserva la comida en el diario.',
  nvCdPhrases: { open: 'Estos recuerdos se guardan en este dispositivo. El chat en castellano funciona sin memoria y no usa este cuaderno.', empty: 'Aún no he guardado recuerdos. La conversación está disponible en portugués de Portugal.',
    fixed: 'Listo, ya lo he corregido.', forgot: 'Ya lo he olvidado.', all: 'He borrado los recuerdos y las preferencias. Los diarios siguen intactos.',
    off: 'No guardaré nuevos recuerdos.', on: 'La memoria está activada.' },
  nvCdFeel: { tired: 'Sentías cansancio.', work: 'Tenías mucho trabajo.', sad: 'Sentías tristeza.', lonely: 'Sentías soledad.', guilt: 'Sentías culpa.', anxious: 'Sentías ansiedad.', proud: 'Sentías orgullo.', ok: 'Estabas bien.', refusal: 'Me contaste que el bebé no quiso comer.' },
  nvCdProfile: { ajuda: 'Quién te ayuda', trabalho: 'Trabajo y vuelta al trabajo', fase: 'Etapa de alimentación complementaria', gosta: 'Al bebé le gusta', recusa: 'El bebé rechaza', mae: 'Cómo suele sentirse mamá', outros: 'Otros datos importantes' },
  nvCdMoment: 'Un momento para mí', nvCdTomorrow: 'Mañana', nvCdTopics: { draw: 'Dibujar', read: 'Leer', walk: 'Pasear', paint: 'Pintar', write: 'Escribir', sing: 'Cantar' }
});
Object.assign(window.DiaryI18n.en, {
  nvCdTitle: 'Cloud’s notebook', nvCdSettings: 'Cloud', nvCdLead: 'Review, edit or delete what Cloud remembers about you.',
  nvCdRemember: 'Let Cloud remember me',
  nvCdRememberOn: 'I can remember the days we talked, the topics and how you felt. Turning memory off stops new personal memories and pauses family preferences. To delete memories, choose “Forget everything”.',
  nvCdRememberOff: 'By turning memory on, you expressly agree that I can save the days we talked, the topics and how you felt on this device to personalise our conversations. You can delete memories or turn memory off.',
  nvNameLabel: 'Cloud’s name', nvCdName: 'My name', nvCdNameIs: n => 'You call me ' + n + '.', nvCdNameNone: 'You haven’t given me a name yet.',
  nvCdMoods: 'How you’ve been feeling', nvCdMoodsNone: 'You haven’t told me how you’re feeling yet.', nvCdTalkedDay: 'We chatted for a while.',
  nvCdFoods: 'Foods your baby refused', nvCdFoodsNote: 'The meal stays in your baby’s diary. You decide whether I mention it.', nvCdFoodsNone: 'I don’t remember any refusals.',
  nvCdDays: 'Our time together', nvCdMet: d => 'We met on ' + d + '.', nvCdTalked: n => 'We talked on ' + n + (n === 1 ? ' day' : ' days') + ' in the last month.',
  nvCdStreak: n => n + ' days in a row.', nvCdDaysNone: 'We’re still getting to know each other.',
  nvCdNotes: 'My notes (AI test)', nvCdNotesNote: 'What I saved from conversations with AI.',
  nvCdToday: 'Today', nvCdYesterday: 'Yesterday', nvCdFix: 'Edit', nvCdForget: 'Forget', nvCdSave: 'Save',
  nvCdAll: 'Forget everything', nvCdAllAsk: 'Delete personal memories and family preferences for all babies? The diaries will stay as they are.', nvCdAllYes: 'Yes, forget everything',
  nvCdPrivacy: 'The notebook is excluded from account backups. During the AI test, notes and conversations may be sent to Anthropic when memory is on. Forgetting a refusal keeps the meal in the diary.',
  nvCdPhrases: { open: 'These memories stay on this device. We can chat in European Portuguese.', empty: 'I haven’t saved any memories yet. We can chat in European Portuguese.',
    fixed: 'I’ve updated that.', forgot: 'I’ve forgotten that.', all: 'I’ve cleared the memories and preferences. Your diaries are unchanged.',
    off: 'I won’t save new memories.', on: 'Memory is on.' },
  nvCdFeel: { tired: 'You felt tired.', work: 'You had a lot of work.', sad: 'You felt low.', lonely: 'You felt lonely.', guilt: 'You felt guilty.', anxious: 'You felt anxious.', proud: 'You felt proud.', ok: 'You felt good.', refusal: 'You told me your baby didn’t want to eat.' },
  nvCdProfile: { ajuda: 'Who helps you', trabalho: 'Work and returning to work', fase: 'Stage of introducing foods', gosta: 'Your baby likes', recusa: 'Your baby refuses', mae: 'How Mum usually feels', outros: 'Other important details' },
  nvCdMoment: 'A moment for me', nvCdTomorrow: 'Tomorrow', nvCdTopics: { draw: 'Drawing', read: 'Reading', walk: 'Going for a walk', paint: 'Painting', write: 'Writing', sing: 'Singing' }
});
Object.assign(window.DiaryI18n.fr, {
  nvCdTitle: 'Le carnet de Nuage', nvCdSettings: 'Nuage', nvCdLead: 'Consulte, corrige ou efface les souvenirs de Nuage.',
  nvCdRemember: 'Autoriser Nuage à se souvenir de moi',
  nvCdRememberOn: 'Je peux retenir les jours, les sujets et tes émotions. Désactiver la mémoire empêche de créer de nouveaux souvenirs personnels et suspend les préférences familiales. Pour effacer les souvenirs, choisis « Tout oublier ».',
  nvCdRememberOff: 'En activant la mémoire, tu m’autorises expressément à garder sur cet appareil les jours, les sujets et tes émotions pour personnaliser la conversation. Tu peux effacer les souvenirs ou désactiver la mémoire.',
  nvNameLabel: 'Nom de Nuage', nvCdName: 'Mon nom', nvCdNameIs: n => 'Tu m’appelles ' + n + '.', nvCdNameNone: 'Tu ne m’as pas encore donné de nom.',
  nvCdMoods: 'Tes émotions', nvCdMoodsNone: 'Tu ne m’as pas encore dit comment tu te sens.', nvCdTalkedDay: 'On a discuté un peu.',
  nvCdFoods: 'Les aliments refusés par bébé', nvCdFoodsNote: 'Le repas reste dans le journal de bébé. Tu décides si je peux en parler.', nvCdFoodsNone: 'Je ne me souviens d’aucun refus.',
  nvCdDays: 'Depuis notre rencontre', nvCdMet: d => 'On a fait connaissance le ' + d + '.', nvCdTalked: n => 'On a discuté ' + n + (n === 1 ? ' jour' : ' jours') + ' au cours du dernier mois.',
  nvCdStreak: n => n + ' jours de suite.', nvCdDaysNone: 'On apprend à se connaître.',
  nvCdNotes: 'Mes notes (essai avec IA)', nvCdNotesNote: 'Ce que j’ai gardé des conversations avec l’IA.',
  nvCdToday: 'Aujourd’hui', nvCdYesterday: 'Hier', nvCdFix: 'Corriger', nvCdForget: 'Oublier', nvCdSave: 'Enregistrer',
  nvCdAll: 'Tout oublier', nvCdAllAsk: 'Effacer les souvenirs personnels et les préférences familiales de tous les bébés ? Les journaux resteront intacts.', nvCdAllYes: 'Oui, tout oublier',
  nvCdPrivacy: 'Le carnet est exclu de la sauvegarde du compte. Pendant l’essai avec IA, si la mémoire est activée, des notes et conversations peuvent être envoyées à Anthropic. Oublier un refus conserve le repas dans le journal.',
  nvCdPhrases: { open: 'Ces souvenirs restent sur cet appareil. On peut discuter en portugais du Portugal.', empty: 'Je n’ai encore rien gardé. On peut discuter en portugais du Portugal.',
    fixed: 'C’est corrigé.', forgot: 'C’est oublié.', all: 'Les souvenirs et les préférences sont effacés. Les journaux restent intacts.',
    off: 'Je ne garderai plus de nouveaux souvenirs.', on: 'La mémoire est activée.' },
  nvCdFeel: { tired: 'Tu ressentais de la fatigue.', work: 'Tu avais beaucoup de travail.', sad: 'Tu avais le moral bas.', lonely: 'Tu ressentais de la solitude.', guilt: 'Tu ressentais de la culpabilité.', anxious: 'Tu ressentais de l’anxiété.', proud: 'Tu ressentais de la fierté.', ok: 'Tu allais bien.', refusal: 'Tu m’as dit que bébé ne voulait pas manger.' },
  nvCdProfile: { ajuda: 'Qui t’aide', trabalho: 'Travail et reprise du travail', fase: 'Étape de diversification alimentaire', gosta: 'Bébé aime', recusa: 'Bébé refuse', mae: 'Comment se sent maman en général', outros: 'Autres informations importantes' },
  nvCdMoment: 'Un moment pour moi', nvCdTomorrow: 'Demain', nvCdTopics: { draw: 'Dessiner', read: 'Lire', walk: 'Se promener', paint: 'Peindre', write: 'Écrire', sing: 'Chanter' }
});

// Pesquisa de receitas e ingredientes. O tempo cruza-se com a fase selecionada.
window.DiaryI18n.pt.recipeFilters = {
  other: 'Ver todas as fases',
  label: 'Tempo de preparação', any: 'Sem limite', until: n => 'Até ' + n + ' min', clear: 'Limpar pesquisa e tempo',
  count: n => n === 1 ? '1 receita' : n + ' receitas'
};
window.DiaryI18n.en.recipeFilters = {
  other: 'See all stages',
  label: 'Preparation time', any: 'Any time', until: n => 'Up to ' + n + ' min', clear: 'Clear search and time',
  count: n => n === 1 ? '1 recipe' : n + ' recipes'
};
window.DiaryI18n.es.recipeFilters = {
  other: 'Ver todas las etapas',
  label: 'Tiempo de preparación', any: 'Sin límite', until: n => 'Hasta ' + n + ' min', clear: 'Borrar búsqueda y tiempo',
  count: n => n === 1 ? '1 receta' : n + ' recetas'
};
window.DiaryI18n.fr.recipeFilters = {
  other: 'Voir toutes les étapes',
  label: 'Temps de préparation', any: 'Sans limite', until: n => n + ' min max.', clear: 'Effacer la recherche et la durée',
  count: n => n <= 1 ? n + ' recette' : n + ' recettes'
};

// Plano semanal e compras. As opções da prévia duram só enquanto está aberta.
window.DiaryI18n.pt.weekTools = {
  toList: 'Ver lista de compras',
  swap: 'Trocar', replace: 'Em vez de', changed: 'Receita trocada', already: 'Já está no plano', full: 'Dia completo',
  cancel: 'Cancelar', confirm: 'Retirar todas as receitas desta semana e as respetivas marcas de compras? As outras semanas ficam iguais.',
  days: 'Dias com plano', have: 'Já tenho', missing: 'Só o que falta', origins: 'Ver receitas', complete: 'Já tens tudo para estas receitas.',
  trySwap: 'Troca um prato e vê o que falta comprar. O teu diário fica igual.',
  noIdeas: 'Sem outras sugestões para esta fase. Podes consultar as receitas.'
};
window.DiaryI18n.es.weekTools = {
  toList: 'Ver la lista de la compra',
  swap: 'Cambiar', replace: 'En lugar de', changed: 'Receta cambiada', already: 'Ya está en el plan', full: 'Día completo',
  cancel: 'Cancelar', confirm: '¿Quitar todas las recetas de esta semana y sus marcas de la lista de la compra? Las demás semanas quedan igual.',
  days: 'Días con plan', have: 'Ya tengo', missing: 'Solo lo que falta', origins: 'Ver recetas', complete: 'Ya tienes todo para estas recetas.',
  trySwap: 'Cambia un plato y mira qué te falta comprar. Tu diario no cambia.',
  noIdeas: 'No hay más sugerencias para esta etapa. Puedes consultar las recetas.'
};
window.DiaryI18n.en.weekTools = {
  toList: 'View shopping list',
  swap: 'Swap', replace: 'Instead of', changed: 'Recipe swapped', already: 'Already planned', full: 'Day full',
  cancel: 'Cancel', confirm: 'Remove all recipes and shopping ticks for this week? Other weeks will stay the same.',
  days: 'Days planned', have: 'Already have', missing: 'Still needed', origins: 'Show recipes', complete: 'You have everything for these recipes.',
  trySwap: 'Swap a dish and see what you need to buy. Your diary stays the same.',
  noIdeas: 'No more ideas for this stage. You can still browse the recipes.'
};
window.DiaryI18n.fr.weekTools = {
  toList: 'Voir la liste de courses',
  swap: 'Changer', replace: 'À la place de', changed: 'Recette remplacée', already: 'Déjà au menu', full: 'Journée complète',
  cancel: 'Annuler', confirm: 'Retirer toutes les recettes de cette semaine et décocher les achats correspondants ? Les autres semaines restent inchangées.',
  days: 'Jours prévus', have: 'Déjà chez moi', missing: 'Ce qui manque', origins: 'Voir les recettes', complete: 'Tu as tout pour ces recettes.',
  trySwap: 'Change un plat pour voir ce qu’il te reste à acheter. Ton journal reste intact.',
  noIdeas: 'Pas d’autres idées pour cette étape. Tu peux consulter les recettes.'
};

window.DiaryI18n.pt.atHome = {"title":"Tenho em casa","intro":"Escolhe o que tens. As receitas que usam mais dos teus ingredientes aparecem primeiro.","search":"Procurar ingrediente","more":"Ver todos os ingredientes","less":"Ver menos","remove":"Retirar","all":"Usar todos os escolhidos","uses":"Usa","quantities":"Conferir quantidades","check":"As linhas com ✓ correspondem ao que escolheste. Confirma as quantidades e os restantes ingredientes.","noFood":"Não encontrei esse ingrediente nas sugestões para este perfil.","none":"Não há receitas para esta combinação e este tempo.","relax":"Ver outras combinações","back":"Voltar às receitas","clear":"Limpar escolhas","short":"Ingrediente"};
window.DiaryI18n.es.atHome = {"title":"Tengo en casa","intro":"Elige lo que tienes. Primero verás las recetas que usan más ingredientes de tu selección.","search":"Buscar un ingrediente","more":"Ver todos los ingredientes","less":"Ver menos","remove":"Quitar","all":"Usar todos los elegidos","uses":"Usa","quantities":"Comprobar cantidades","check":"Las líneas con ✓ coinciden con tu selección. Comprueba las cantidades y el resto de ingredientes.","noFood":"No he encontrado ese ingrediente en las sugerencias para este perfil.","none":"No hay recetas para esta combinación y este tiempo.","relax":"Ver otras combinaciones","back":"Volver a las recetas","clear":"Borrar selección","short":"Ingrediente"};
window.DiaryI18n.en.atHome = {"title":"What I have","intro":"Pick what you have. Recipes that use more of your ingredients come first.","search":"Find an ingredient","more":"Show all ingredients","less":"Show less","remove":"Remove","all":"Use everything I picked","uses":"Uses","quantities":"Check quantities","check":"A ✓ marks a match with your selection. Check the amounts and the other ingredients.","noFood":"That ingredient isn’t in the suggestions for this profile.","none":"No recipes match this combination and time limit.","relax":"See other combinations","back":"Back to recipes","clear":"Clear selection","short":"Ingredient"};
window.DiaryI18n.fr.atHome = {"title":"Chez moi","intro":"Choisis ce que tu as. Les recettes qui utilisent le plus de tes ingrédients s’affichent en premier.","search":"Chercher un ingrédient","more":"Voir tous les ingrédients","less":"Voir moins","remove":"Retirer","all":"Utiliser toute ma sélection","uses":"Avec","quantities":"Vérifier les quantités","check":"Les lignes avec ✓ correspondent à ta sélection. Vérifie les quantités et les autres ingrédients.","noFood":"Cet ingrédient ne figure pas dans les idées pour ce profil.","none":"Aucune recette ne correspond à cette sélection et à cette durée.","relax":"Voir d’autres combinaisons","back":"Retour aux recettes","clear":"Effacer les choix","short":"Ingrédient"};

window.DiaryI18n.pt.sleepPattern = {
  totals:"Duração",
  hours:"Horários",
  openDay:"Abrir dia",
  prior:"Escolhe o dia em que acordou. A zona sombreada mostra a véspera, em hora local.",
  sameDay:"Escolhe um dia para ver os horários locais. O traço indica que não há registos.",
  offset:"Quando a hora local muda durante o sono, o ponto assinala apenas o despertar.",
  title:'Ritmo do sono', days:(n,all)=>'Dias com registos · '+n+' / '+all,
  empty:'Sem registos nestes dias', emptyDay:'Sem registos', chart:'Sono registado por dia',
  average:'Média por dia com registos',
  common:(n,total,from,to)=>'Em '+n+' dos '+total+' dias com registos, o período mais longo terminou entre as '+from+' e as '+to+'.',
  sparse:'Ainda há poucos dias para comparar horários.',
  varied:'Não se destacou uma hora de despertar nos períodos mais longos.',
  note:'Toca num dia para o abrir. O traço indica que não há registos. A média só inclui os dias com registos, mesmo que estejam incompletos.'
};
window.DiaryI18n.es.sleepPattern = {
  totals:"Duración",
  hours:"Horarios",
  openDay:"Abrir día",
  prior:"Elige el día en que se despertó. La zona sombreada muestra el día anterior, en hora local.",
  sameDay:"Elige un día para ver las horas locales. El guion indica que no hay registros.",
  offset:"Si cambia la hora local durante el sueño, el punto indica solo la hora de despertar.",
  title:'Ritmo de sueño', days:(n,all)=>'Días con registros · '+n+' / '+all,
  empty:'Sin registros en estos días', emptyDay:'Sin registros', chart:'Sueño registrado por día',
  average:'Media por día con registros',
  common:(n,total,from,to)=>'En '+n+' de los '+total+' días con registros, el periodo más largo terminó entre las '+from+' y las '+to+'.',
  sparse:'Todavía hay pocos días para comparar horarios.',
  varied:'No destacó ninguna hora de despertar en los periodos más largos.',
  note:'Toca un día para abrirlo. El guion indica que no hay registros. La media solo incluye los días con registros, aunque estén incompletos.'
};
window.DiaryI18n.en.sleepPattern = {
  totals:"Duration",
  hours:"Times",
  openDay:"Open day",
  prior:"Select the day your baby woke up. Shading marks the previous day in local time.",
  sameDay:"Select a day to see local times. A dash means no entries.",
  offset:"If local time changed during sleep, the dot marks only the wake-up time.",
  title:'Sleep patterns', days:(n,all)=>'Days logged · '+n+' / '+all,
  empty:'No entries for these days', emptyDay:'No entries', chart:'Sleep logged per day',
  average:'Average per day logged',
  common:(n,total,from,to)=>'On '+n+' of the '+total+' days logged, the longest sleep ended between '+from+' and '+to+'.',
  sparse:'There are too few days to compare times yet.',
  varied:'No single wake-up time stood out for the longest stretches of sleep.',
  note:'Tap a day to open it. A dash means no entries. Only days with entries count towards the average, even if the records are incomplete.'
};
window.DiaryI18n.fr.sleepPattern = {
  totals:"Durée",
  hours:"Horaires",
  openDay:"Voir le jour",
  prior:"Choisis le jour du réveil. La zone ombrée indique la veille, en heure locale.",
  sameDay:"Choisis un jour pour voir les heures locales. Le tiret indique une absence de données.",
  offset:"Quand l’heure locale change pendant le sommeil, le point indique uniquement l’heure du réveil.",
  title:'Rythme de sommeil', days:(n,all)=>'Jours renseignés · '+n+' / '+all,
  empty:'Aucune donnée ces jours-ci', emptyDay:'Aucune donnée', chart:'Sommeil noté par jour',
  average:'Moyenne par jour renseigné',
  common:(n,total,from,to)=>'Sur '+n+' des '+total+' jours renseignés, la période de sommeil la plus longue a pris fin entre '+from+' et '+to+'.',
  sparse:'Il y a encore trop peu de jours pour comparer les horaires.',
  varied:'Aucune heure de réveil ne se dégage pour les périodes les plus longues.',
  note:'Touche un jour pour l’ouvrir. Le tiret indique une absence de données. La moyenne inclut uniquement les jours renseignés, même incomplets.'
};

window.DiaryI18n.pt.familyRecap = {"title":"A semana da família","intro":"Descobertas do bebé e um momento para ti","previous":"7 dias anteriores","current":"Últimos 7 dias","foodDays":"Dias à mesa","meals":"Refeições","empty":"Sem registos de refeições nestes dias.","oneSleep":"período de sono registado","sleeps":"períodos de sono registados","care":"E tu, como foi a tua semana?","hint":"Escolhe um momento para ti. A escolha não fica guardada.","pauses":[["Uma pausa","Se puderes, pousa o telemóvel por um instante. O que te faria bem agora?"],["Uma pequena vitória","Que coisa pequenina conseguiste fazer por ti esta semana e gostavas de recordar?"],["Pedir ajuda","Há alguém a quem possas dizer «Podes tratar da próxima refeição para eu descansar um bocadinho?»"]]};
window.DiaryI18n.es.familyRecap = {"title":"La semana en familia","intro":"Los descubrimientos del bebé y un momento para ti","previous":"7 días anteriores","current":"Últimos 7 días","foodDays":"Días en la mesa","meals":"Comidas","empty":"No hay comidas registradas en estos días.","oneSleep":"periodo de sueño registrado","sleeps":"periodos de sueño registrados","care":"¿Y tú, cómo ha ido tu semana?","hint":"Elige un momento para ti. Tu elección no se guarda.","pauses":[["Una pausa","Si puedes, deja el móvil un momento. ¿Qué te sentaría bien ahora?"],["Una pequeña victoria","¿Qué pequeña cosa has hecho por ti esta semana que te gustaría recordar?"],["Pedir ayuda","¿Hay alguien a quien puedas decirle «¿Puedes encargarte de la próxima comida para que descanse un rato?»"]]};
window.DiaryI18n.en.familyRecap = {"title":"Your family’s week","intro":"Baby’s discoveries and a moment for you","previous":"Previous 7 days","current":"Last 7 days","foodDays":"Days at the table","meals":"Meals","empty":"No meals recorded on these days.","oneSleep":"sleep period logged","sleeps":"sleep periods logged","care":"And you, how was your week?","hint":"Choose a moment for yourself. Your choice won’t be saved.","pauses":[["Take a break","If you can, put your phone down for a moment. What would feel good right now?"],["A small win","What’s one little thing you did for yourself this week that you’d like to remember?"],["Ask for help","Is there someone you could ask, “Could you take care of the next meal so I can have a little rest?”"]]};
window.DiaryI18n.fr.familyRecap = {"title":"La semaine en famille","intro":"Les découvertes de bébé et un moment pour toi","previous":"7 jours précédents","current":"7 derniers jours","foodDays":"Jours à table","meals":"Repas","empty":"Aucun repas enregistré pour ces jours.","oneSleep":"période de sommeil enregistrée","sleeps":"périodes de sommeil enregistrées","care":"Et toi, comment s’est passée ta semaine ?","hint":"Choisis un moment pour toi. Ton choix ne sera pas enregistré.","pauses":[["Une pause","Si tu peux, pose ton téléphone un instant. Qu’est-ce qui te ferait du bien maintenant ?"],["Une petite victoire","Quelle petite chose as-tu faite pour toi cette semaine dont tu aimerais te souvenir ?"],["Demander de l’aide","À qui pourrais-tu dire « Tu pourrais t’occuper du prochain repas pour que je me repose un peu ? »"]]};

// Primeira utilização
window.DiaryI18n.pt.entryWays = {"lead": "Escolhe o que queres personalizar ou começa só com o essencial.", "quick": "Só o essencial", "hint": "Saltar os objetivos, o nome e a data de nascimento."};
window.DiaryI18n.es.entryWays = {"lead": "Elige qué quieres personalizar o empieza solo con lo esencial.", "quick": "Solo lo esencial", "hint": "Omitir los objetivos, el nombre y la fecha de nacimiento."};
window.DiaryI18n.en.entryWays = {"lead": "Choose what to personalise or start with just the basics.", "quick": "Just the basics", "hint": "Skip goals, name and date of birth."};
window.DiaryI18n.fr.entryWays = {"lead": "Personnalisez votre parcours ou commencez par l’essentiel.", "quick": "L’essentiel", "hint": "Passer les objectifs, le prénom et la date de naissance."};

window.DiaryI18n.pt.firstDestination = {"ask": "Por onde queres começar?", "meal": "Refeição"};
window.DiaryI18n.es.firstDestination = {"ask": "¿Por dónde quieres empezar?", "meal": "Comida"};
window.DiaryI18n.en.firstDestination = {"ask": "Where would you like to start?", "meal": "Meal"};
window.DiaryI18n.fr.firstDestination = {"ask": "Par où souhaitez-vous commencer ?", "meal": "Repas"};

// Resumo local por dia
window.DiaryI18n.pt.familyDays = {title:'Dia a dia', logged:'Com registos', empty:'Sem registos neste dia.', legend:'Dias com registos'};
window.DiaryI18n.es.familyDays = {title:'Día a día', logged:'Con registros', empty:'No hay registros para este día.', legend:'Días con registros'};
window.DiaryI18n.en.familyDays = {title:'Day by day', logged:'Entries recorded', empty:'No entries for this day.', legend:'Days with entries'};
window.DiaryI18n.fr.familyDays = {title:'Jour par jour', logged:'Avec des entrées', empty:'Aucune entrée ce jour-là.', legend:'Jours avec des entrées'};
